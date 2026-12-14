import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  Layers, CheckCircle2, Users, Image as ImageIcon, FileSpreadsheet,
  ArrowRight, MessageCircle, Sparkles, Clock, Paperclip, Megaphone
} from 'lucide-react';

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const {
    currentUser,
    currentBranch,
    myClasses,
    classList,
    childrenList,
    protaItems,
    cpElements,
    kktpCriteria,
    indicators,
    annualPrograms,
    rpmPlans,
    assessments,
    attendances,
    markAttendance,
    comments,
    broadcasts,
  } = useApp();

  const activeClass = myClasses?.[0] || classList?.[0] || null;
  const classStudents = useMemo(() => {
    if (!activeClass) return childrenList;
    return childrenList.filter(c => c.classId === activeClass.id);
  }, [childrenList, activeClass]);

  const today = new Date().toISOString().split('T')[0];
  const myTeacherId = currentUser?.userId || currentUser?.id;

  const latestRpms = useMemo(() => {
    return [...rpmPlans]
      .filter(r => !activeClass || r.classId === activeClass.id || r.teacherId === myTeacherId)
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
      .slice(0, 3);
  }, [rpmPlans, activeClass, myTeacherId]);

  const parentInteractions = useMemo(() => {
    return comments
      .filter(c => c.userRole === 'parent')
      .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
      .slice(0, 4);
  }, [comments]);

  return (
    <div className="pb-6">
      {/* ── Header Guru ── */}
      <div className="page-header">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-pink-200 text-[11px] font-black uppercase tracking-wider">
              MBOIS • {currentBranch?.name || 'PAUD Islam Plus Arjuna'} • {activeClass?.name || 'Wali Kelas'}
            </span>
            <h1 className="text-white font-black text-xl sm:text-2xl leading-tight mt-1">
              Halo, {currentUser?.name || 'Bunda Guru'} 👋
            </h1>
            <p className="text-pink-100 text-xs font-semibold mt-1">
              Data kurikulum Kepala Sekolah sudah siap. Tinggal centang & drag ke RPM, lalu ceklis Asesmen!
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/teacher/rpm')}
            className="btn-k btn-k-white btn-k-sm"
          >
            <Sparkles size={14} /> + Susun RPM
          </button>
        </div>
      </div>

      <div className="section-body">
        {/* ── 1. Kotak Masuk Kurikulum dari Kepala Sekolah ── */}
        <div className="k-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                Kiriman Kepala Sekolah
              </span>
              <h2 className="font-black text-sm text-slate-900 mt-1">
                4 Pilar Kurikulum Aktif (Siap Dipakai di RPM & Asesmen)
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl p-3 bg-purple-50 border border-purple-100">
              <div className="text-xs font-black text-purple-800">📅 1. Prota</div>
              <div className="text-lg font-black text-slate-900 mt-0.5">{protaItems.length} Tema</div>
              <div className="text-[10px] font-semibold text-slate-500">Payung tema tahunan</div>
            </div>
            <div className="rounded-2xl p-3 bg-sky-50 border border-sky-100">
              <div className="text-xs font-black text-sky-800">🎯 2. CP-ATP</div>
              <div className="text-lg font-black text-slate-900 mt-0.5">
                {cpElements.length} CP • {cpElements.reduce((s, c) => s + (c.tps?.length || 0), 0)} ATP
              </div>
              <div className="text-[10px] font-semibold text-slate-500">Fase Fondasi PAUD</div>
            </div>
            <div className="rounded-2xl p-3 bg-amber-50 border border-amber-100">
              <div className="text-xs font-black text-amber-800">⭐ 3. KKTP</div>
              <div className="text-lg font-black text-slate-900 mt-0.5">{kktpCriteria.length} Skala</div>
              <div className="text-[10px] font-semibold text-slate-500">BM • MB • BSH • BSB</div>
            </div>
            <div className="rounded-2xl p-3 bg-emerald-50 border border-emerald-100">
              <div className="text-xs font-black text-emerald-800">🧩 4. Indikator</div>
              <div className="text-lg font-black text-slate-900 mt-0.5">{indicators.length} Kartu</div>
              <div className="text-[10px] font-semibold text-slate-500">Siap Drag & Centang</div>
            </div>
          </div>

          {annualPrograms.length > 0 && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Paperclip size={14} className="text-purple-600" />
                <span>{annualPrograms.length} dokumen lampiran resmi dari Kepala Sekolah tersedia.</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/teacher/rpm')}
                className="text-xs font-black text-purple-700 hover:underline"
              >
                Buka di Ruang RPM ➔
              </button>
            </div>
          )}
        </div>

        {/* ── 2. Dua Menu Utama Tugas Guru ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            onClick={() => navigate('/teacher/rpm')}
            className="k-card p-4 cursor-pointer border-2 border-transparent hover:border-purple-400 transition-all bg-gradient-to-br from-purple-700 to-indigo-800 text-white"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-white/20 uppercase">
                Tugas Guru 1
              </span>
              <Layers size={22} className="text-pink-200" />
            </div>
            <h3 className="font-black text-base mt-2.5">1. Buat RPM Mingguan</h3>
            <p className="text-xs text-purple-100 font-semibold mt-1 leading-relaxed">
              Pilih tema Prota, lalu <strong>Centang / Drag & Drop</strong> kartu indikator Kepala Sekolah dan tulis ragam main.
            </p>
            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs font-black">
              <span>{rpmPlans.length} RPM Tersimpan</span>
              <span className="inline-flex items-center gap-1">Buka Kanvas <ArrowRight size={14} /></span>
            </div>
          </div>

          <div
            onClick={() => navigate('/teacher/assessment')}
            className="k-card p-4 cursor-pointer border-2 border-transparent hover:border-emerald-400 transition-all bg-gradient-to-br from-emerald-600 to-teal-700 text-white"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-white/20 uppercase">
                Tugas Guru 2
              </span>
              <CheckCircle2 size={22} className="text-emerald-200" />
            </div>
            <h3 className="font-black text-base mt-2.5">2. Asesmen & Hasil Asesmen</h3>
            <p className="text-xs text-emerald-50 font-semibold mt-1 leading-relaxed">
              Ceklis KKTP 1-Tap sekelas, Catatan Anekdot, Hasil Karya & Foto Berseri — otomatis ke Ortu & Laporan.
            </p>
            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs font-black">
              <span>{assessments.length} Rekaman Asesmen</span>
              <span className="inline-flex items-center gap-1">Mulai Nilai <ArrowRight size={14} /></span>
            </div>
          </div>
        </div>

        {/* ── Pintasan Menu Tetap (Data Siswa, Galeri, Laporan) ── */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/students')}
            className="k-card p-3 text-left hover:border-purple-300 transition-all"
          >
            <Users size={18} className="text-purple-700" />
            <div className="font-black text-xs text-slate-900 mt-1.5">Data Siswa</div>
            <div className="text-[11px] font-semibold text-slate-500">
              {classStudents.length} di kelas • {childrenList.length} cabang
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/gallery')}
            className="k-card p-3 text-left hover:border-purple-300 transition-all"
          >
            <ImageIcon size={18} className="text-pink-600" />
            <div className="font-black text-xs text-slate-900 mt-1.5">Galeri</div>
            <div className="text-[11px] font-semibold text-slate-500">Dokumentasi kegiatan</div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="k-card p-3 text-left hover:border-purple-300 transition-all"
          >
            <FileSpreadsheet size={18} className="text-emerald-600" />
            <div className="font-black text-xs text-slate-900 mt-1.5">Laporan e-Rapor</div>
            <div className="text-[11px] font-semibold text-slate-500">Tarik otomatis data</div>
          </button>
        </div>

        {/* ── 3. Status RPM & Feedback Kepala Sekolah ── */}
        {latestRpms.length > 0 && (
          <div className="k-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900">📋 Status RPM & Feedback Kepala Sekolah</h3>
              <button
                type="button"
                onClick={() => navigate('/teacher/rpm')}
                className="text-xs font-black text-purple-700 hover:underline"
              >
                Lihat Semua
              </button>
            </div>
            {latestRpms.map((rpm) => (
              <div key={rpm.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-black text-xs text-slate-900">
                    Minggu ke-{rpm.weekNumber}: {rpm.theme} {rpm.subTheme ? `(${rpm.subTheme})` : ''}
                  </span>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      rpm.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : rpm.status === 'revision'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rpm.status === 'approved'
                      ? 'Disetujui Kepsek 👍'
                      : rpm.status === 'revision'
                        ? 'Perlu Revisi'
                        : 'Menunggu Validasi'}
                  </span>
                </div>
                {rpm.principalFeedback ? (
                  <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                    💬 Kepsek: “{rpm.principalFeedback}”
                  </p>
                ) : (
                  <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                    <Clock size={12} /> {(rpm.indicatorIds || []).length} indikator siap dinilai di Asesmen
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── 4. Presensi Cepat Siswa Hari Ini (Otomatis Masuk ke Laporan) ── */}
        <div className="k-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-black text-sm text-slate-900">
                🙋‍♀️ Presensi Cepat Kelas Hari Ini ({today})
              </h3>
              <p className="text-[11px] font-semibold text-slate-500">
                Rekap kehadiran otomatis ditarik ke Laporan Semester & Dashboard Orang Tua.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {classStudents.length === 0 ? (
              <p className="text-xs font-bold text-slate-400 text-center py-4">Belum ada siswa di kelas ini.</p>
            ) : (
              classStudents.map((stu) => {
              const todayAtt = attendances.find(a => a.childId === stu.id && a.date === today);
              const curStatus = todayAtt?.status || '';
              return (
                <div
                  key={stu.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={stu.photo}
                      alt={stu.name}
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-black text-xs text-slate-900 truncate">{stu.name}</div>
                      <div className="text-[10px] font-bold text-slate-400">{stu.className || stu.class}</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {['Hadir', 'Sakit', 'Izin'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => markAttendance(stu.id, st)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all ${
                          curStatus === st
                            ? st === 'Hadir'
                              ? 'bg-emerald-600 text-white'
                              : st === 'Sakit'
                                ? 'bg-amber-500 text-white'
                                : 'bg-sky-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
            )}
          </div>
        </div>

        {/* ── 5. Pengumuman & Broadcast Sekolah ── */}
        {broadcasts.length > 0 && (
          <div className="k-card p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Megaphone size={16} className="text-purple-600" />
              <h3 className="font-black text-sm text-slate-900">
                Pengumuman Sekolah ({broadcasts.length})
              </h3>
            </div>
            {broadcasts.slice(0, 3).map((bc) => (
              <div key={bc.id} className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 text-xs">
                <div className="font-black text-slate-900">{bc.title}</div>
                <p className="font-semibold text-slate-600 mt-0.5">{bc.message}</p>
                {bc.createdBy && (
                  <p className="text-[10px] font-bold text-slate-400 mt-1">Oleh: {bc.createdBy}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── 5. Respon & Apresiasi Terbaru Orang Tua ── */}
        {parentInteractions.length > 0 && (
          <div className="k-card p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <MessageCircle size={16} className="text-pink-600" />
              <h3 className="font-black text-sm text-slate-900">
                Interaksi & Apresiasi Terbaru Orang Tua
              </h3>
            </div>
            <div className="space-y-2">
              {parentInteractions.map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-pink-50/60 border border-pink-100 text-xs flex items-start justify-between gap-2">
                  <div>
                    <span className="font-black text-slate-900">{c.userName}: </span>
                    <span className="font-semibold text-slate-700">
                      {c.isReaction ? `Memberi reaksi ${c.emoji}` : `“${c.text}”`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/teacher/assessment')}
                    className="text-[11px] font-black text-purple-700 flex-shrink-0 hover:underline"
                  >
                    Lihat
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

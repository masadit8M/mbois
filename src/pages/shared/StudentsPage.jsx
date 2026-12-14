import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  Search, UserPlus, Pencil, FileText, CheckCircle2, Ruler, Scale, HeartPulse, Phone
} from 'lucide-react';

export default function StudentsPage() {
  const navigate = useNavigate();
  const {
    currentUser,
    classList,
    parents,
    childrenList,
    assessments,
    attendances,
    markAttendance,
    addChildAccount,
    updateChildProfile,
  } = useApp();

  const isStaff = ['principal', 'teacher', 'superadmin'].includes(currentUser?.role);
  const myParentId = currentUser?.userId || currentUser?.id;

  const visibleStudents = useMemo(() => {
    if (currentUser?.role === 'parent') {
      const childIds = currentUser?.childIds || [];
      return childrenList.filter(c => childIds.includes(c.id) || c.parentId === myParentId);
    }
    return childrenList;
  }, [childrenList, currentUser, myParentId]);

  const [classFilter, setClassFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  // Modal Tambah Siswa
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newNick, setNewNick] = useState('');
  const [newBirth, setNewBirth] = useState('2021-05-10');
  const [newBornPlace, setNewBornPlace] = useState('Malang');
  const [newGender, setNewGender] = useState('L');
  const [newNis, setNewNis] = useState('');
  const [newNisn, setNewNisn] = useState('');
  const [newClassId, setNewClassId] = useState(classList[0]?.id || '');
  const [newParentId, setNewParentId] = useState(parents[0]?.id || '');
  const [newMotherName, setNewMotherName] = useState('');
  const [newFatherName, setNewFatherName] = useState('');
  const [newParentPhone, setNewParentPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newHobby, setNewHobby] = useState('');

  // Modal Edit Profil & Tumbuh Kembang (TB/BB)
  const [editStudent, setEditStudent] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    nickname: '',
    birthDate: '',
    bornPlace: '',
    gender: '',
    nis: '',
    nisn: '',
    classId: '',
    heightCm: 105,
    weightKg: 17,
    hobby: '',
    healthNotes: '',
    motherName: '',
    fatherName: '',
    parentPhone: '',
    address: '',
  });

  const today = new Date().toISOString().split('T')[0];

  const filteredStudents = useMemo(() => {
    return visibleStudents.filter((stu) => {
      if (classFilter !== 'ALL' && stu.classId !== classFilter && stu.classLevel !== classFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          stu.name?.toLowerCase().includes(q) ||
          stu.nickname?.toLowerCase().includes(q) ||
          stu.nis?.toLowerCase().includes(q) ||
          stu.nisn?.toLowerCase().includes(q) ||
          stu.motherName?.toLowerCase().includes(q) ||
          stu.fatherName?.toLowerCase().includes(q) ||
          stu.className?.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [visibleStudents, classFilter, search]);

  const openEditModal = (stu) => {
    setEditStudent(stu);
    setEditForm({
      name: stu.name || '',
      nickname: stu.nickname || '',
      birthDate: stu.birthDate || '',
      bornPlace: stu.bornPlace || '',
      gender: stu.gender || '',
      nis: stu.nis || '',
      nisn: stu.nisn || '',
      classId: stu.classId || classList[0]?.id || '',
      heightCm: stu.heightCm ?? '',
      weightKg: stu.weightKg ?? '',
      hobby: stu.hobby || '',
      healthNotes: stu.healthNotes || '',
      motherName: stu.motherName || '',
      fatherName: stu.fatherName || '',
      parentPhone: stu.parentPhone || '',
      address: stu.address || '',
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editStudent) return;
    updateChildProfile(editStudent.id, {
      ...editForm,
      heightCm: editForm.heightCm !== '' && editForm.heightCm !== null ? Number(editForm.heightCm) : null,
      weightKg: editForm.weightKg !== '' && editForm.weightKg !== null ? Number(editForm.weightKg) : null,
    });
    setEditStudent(null);
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    const ok = addChildAccount({
      name: newName,
      nickname: newNick,
      birthDate: newBirth,
      bornPlace: newBornPlace,
      gender: newGender,
      nis: newNis,
      nisn: newNisn,
      classId: newClassId || classList[0]?.id,
      parentId: newParentId || parents[0]?.id,
      motherName: newMotherName,
      fatherName: newFatherName,
      parentPhone: newParentPhone,
      address: newAddress,
      hobby: newHobby,
    });
    if (ok) {
      setNewName('');
      setNewNick('');
      setNewNis('');
      setNewNisn('');
      setNewMotherName('');
      setNewFatherName('');
      setNewParentPhone('');
      setNewAddress('');
      setNewHobby('');
      setShowAddModal(false);
    }
  };

  return (
    <div className="pb-6">
      {/* ── Header Halaman ── */}
      <div className="page-header">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-pink-200 text-[11px] font-black uppercase tracking-wider">
              MBOIS • Database Pokok PAUD • Terintegrasi Tumbuh Kembang &amp; Laporan
            </span>
            <h1 className="text-white font-black text-xl sm:text-2xl leading-tight mt-1">
              Data Siswa MBOIS ({visibleStudents.length} Anak)
            </h1>
            <p className="text-pink-100 text-xs font-semibold mt-1">
              Profil identitas, kelas, orang tua, presensi harian, serta data Tinggi/Berat Badan yang ditarik ke Laporan.
            </p>
          </div>

          {isStaff && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-k btn-k-white btn-k-sm"
            >
              <UserPlus size={15} /> + Tambah Siswa
            </button>
          )}
        </div>
      </div>

      <div className="section-body">
        {/* Filter Kelas & Pencarian */}
        {isStaff && (
          <div className="k-card p-3.5 space-y-3">
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama lengkap atau nama panggilan siswa..."
                className="k-input pl-9 text-xs"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setClassFilter('ALL')}
                className={`px-3 py-1.5 rounded-full text-xs font-black whitespace-nowrap ${
                  classFilter === 'ALL'
                    ? 'bg-purple-700 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                Semua Kelas ({visibleStudents.length})
              </button>
              {classList.map((cls) => {
                const count = visibleStudents.filter(s => s.classId === cls.id).length;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => setClassFilter(cls.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-black whitespace-nowrap ${
                      classFilter === cls.id
                        ? 'bg-purple-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cls.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Grid Kartu Siswa */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredStudents.map((stu) => {
            const parentObj = parents.find(p => p.id === stu.parentId);
            const stuAssessments = assessments.filter(a => a.childId === stu.id);
            const todayAtt = attendances.find(a => a.childId === stu.id && a.date === today);

            return (
              <div key={stu.id} className="k-card p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <img
                    src={stu.photo}
                    alt={stu.name}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-purple-200 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-800">
                        {stu.className || stu.class}
                      </span>
                      {stu.gender && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${stu.gender === 'P' ? 'bg-pink-100 text-pink-700' : 'bg-sky-100 text-sky-700'}`}>
                          {stu.gender === 'P' ? '♀ Putri' : '♂ Putra'}
                        </span>
                      )}
                      {stu.nis && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          NIS: {stu.nis}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700">
                        {stuAssessments.length} Asesmen
                      </span>
                    </div>
                    <h3 className="font-black text-sm text-slate-900 mt-1 truncate">
                      {stu.name} {stu.nickname ? `(${stu.nickname})` : ''}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {stu.bornPlace ? `${stu.bornPlace}, ` : ''}{stu.birthDate || '-'} {stu.age ? `• ${stu.age}` : ''}
                      {stu.nisn && stu.nisn !== '-' ? ` • NISN: ${stu.nisn}` : ''}
                    </p>
                  </div>

                  {isStaff && (
                    <button
                      type="button"
                      onClick={() => openEditModal(stu)}
                      className="btn-k btn-k-ghost btn-k-sm"
                      title="Edit profil & TB/BB"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                  )}
                </div>

                {/* Data Tumbuh Kembang (Otomatis Ditarik ke Laporan) */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 rounded-xl p-2.5 border border-slate-100 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Ruler size={14} className="text-sky-600 flex-shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold text-slate-400">Tinggi</div>
                      <div className="font-black text-slate-800">{stu.heightCm ? `${stu.heightCm} cm` : '—'}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Scale size={14} className="text-emerald-600 flex-shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold text-slate-400">Berat</div>
                      <div className="font-black text-slate-800">{stu.weightKg ? `${stu.weightKg} kg` : '—'}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <HeartPulse size={14} className="text-pink-600 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-slate-400">Minat</div>
                      <div className="font-black text-slate-800 truncate">{stu.hobby || '—'}</div>
                    </div>
                  </div>
                </div>

                {/* Info Orang Tua & Alamat + Presensi Hari Ini */}
                {(stu.motherName || stu.fatherName || stu.address) && (
                  <div className="bg-purple-50/50 rounded-xl px-3 py-2 border border-purple-100 text-[11px] text-slate-600 space-y-0.5">
                    {(stu.motherName || stu.fatherName) && (
                      <div>
                        <span className="font-bold text-slate-500">Ibu / Ayah: </span>
                        <span className="font-semibold text-slate-800">
                          {[stu.motherName, stu.fatherName].filter(Boolean).join(' • ')}
                        </span>
                      </div>
                    )}
                    {stu.address && (
                      <div className="truncate" title={stu.address}>
                        <span className="font-bold text-slate-500">Alamat: </span>
                        <span className="font-semibold text-slate-700">{stu.address}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-600 font-semibold flex items-center gap-1.5">
                    <Phone size={12} className="text-purple-600" />
                    <span>
                      Ortu: <strong>{parentObj?.name || stu.motherName || stu.fatherName || 'Wali Murid'}</strong>
                      {(stu.parentPhone || parentObj?.phone) && (stu.parentPhone || parentObj?.phone) !== '-' ? ` (${stu.parentPhone || parentObj?.phone})` : ''}
                    </span>
                  </div>

                  {isStaff ? (
                    <div className="flex items-center gap-1">
                      {['Hadir', 'Sakit', 'Izin'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => markAttendance(stu.id, st)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                            todayAtt?.status === st
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${todayAtt?.status ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      Hari ini: {todayAtt?.status || 'Belum diabsen'}
                    </span>
                  )}
                </div>

                {/* Tombol Aksi Terhubung ke Asesmen & Laporan */}
                <div className="pt-2 border-t border-slate-100 flex gap-2">
                  {currentUser?.role === 'teacher' && (
                    <button
                      type="button"
                      onClick={() => navigate(`/teacher/assessment?childId=${stu.id}`)}
                      className="btn-k btn-k-ghost btn-k-sm flex-1"
                    >
                      <CheckCircle2 size={14} /> Input Asesmen
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate(`/reports?childId=${stu.id}`)}
                    className="btn-k btn-k-primary btn-k-sm flex-1"
                  >
                    <FileText size={14} /> Lihat Laporan Perkembangan
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Modal Tambah Siswa Baru ── */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h2 className="font-black text-base text-slate-900 mb-3">
              ➕ Daftarkan Siswa Baru MBOIS
            </h2>
            <form onSubmit={handleAddStudent} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">Nama Lengkap Anak</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Contoh: Arjuna Pratama"
                    className="k-input"
                    required
                  />
                </div>
                <div>
                  <label className="k-label">Nama Panggilan</label>
                  <input
                    type="text"
                    value={newNick}
                    onChange={e => setNewNick(e.target.value)}
                    placeholder="Contoh: Arjuna"
                    className="k-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="k-label">NIS</label>
                  <input type="text" value={newNis} onChange={e => setNewNis(e.target.value)} placeholder="25011180" className="k-input" />
                </div>
                <div>
                  <label className="k-label">NISN</label>
                  <input type="text" value={newNisn} onChange={e => setNewNisn(e.target.value)} placeholder="Opsional" className="k-input" />
                </div>
                <div>
                  <label className="k-label">Jenis Kelamin</label>
                  <select value={newGender} onChange={e => setNewGender(e.target.value)} className="k-select">
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">Tempat Lahir</label>
                  <input type="text" value={newBornPlace} onChange={e => setNewBornPlace(e.target.value)} className="k-input" />
                </div>
                <div>
                  <label className="k-label">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={newBirth}
                    onChange={e => setNewBirth(e.target.value)}
                    className="k-input"
                  />
                </div>
              </div>

              <div>
                <label className="k-label">Kelas</label>
                <select
                  value={newClassId}
                  onChange={e => setNewClassId(e.target.value)}
                  className="k-select"
                >
                  {classList.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.level})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">Nama Ibu</label>
                  <input type="text" value={newMotherName} onChange={e => setNewMotherName(e.target.value)} className="k-input" />
                </div>
                <div>
                  <label className="k-label">Nama Ayah</label>
                  <input type="text" value={newFatherName} onChange={e => setNewFatherName(e.target.value)} className="k-input" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">No. HP Orang Tua</label>
                  <input type="text" value={newParentPhone} onChange={e => setNewParentPhone(e.target.value)} placeholder="08..." className="k-input" />
                </div>
                <div>
                  <label className="k-label">Alamat</label>
                  <input type="text" value={newAddress} onChange={e => setNewAddress(e.target.value)} className="k-input" />
                </div>
              </div>

              <div>
                <label className="k-label">Tautkan ke Akun Orang Tua</label>
                <select
                  value={newParentId}
                  onChange={e => setNewParentId(e.target.value)}
                  className="k-select"
                >
                  {parents.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="k-label">Minat / Kegemaran Anak</label>
                <input
                  type="text"
                  value={newHobby}
                  onChange={e => setNewHobby(e.target.value)}
                  placeholder="Contoh: Menggambar, menyusun balok, bernyanyi"
                  className="k-input"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-k btn-k-ghost flex-1">
                  Batal
                </button>
                <button type="submit" className="btn-k btn-k-primary flex-1">
                  Simpan Siswa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal Edit Data Siswa & Tumbuh Kembang (TB/BB) ── */}
      {editStudent && (
        <div className="modal-overlay" onClick={() => setEditStudent(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h2 className="font-black text-base text-slate-900 mb-3">
              ✏️ Edit Data Siswa & Tumbuh Kembang
            </h2>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">Nama Lengkap</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                    className="k-input"
                    required
                  />
                </div>
                <div>
                  <label className="k-label">Nama Panggilan</label>
                  <input
                    type="text"
                    value={editForm.nickname}
                    onChange={e => setEditForm({ ...editForm, nickname: e.target.value })}
                    className="k-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="k-label">NIS</label>
                  <input type="text" value={editForm.nis} onChange={e => setEditForm({ ...editForm, nis: e.target.value })} className="k-input" />
                </div>
                <div>
                  <label className="k-label">NISN</label>
                  <input type="text" value={editForm.nisn} onChange={e => setEditForm({ ...editForm, nisn: e.target.value })} className="k-input" />
                </div>
                <div>
                  <label className="k-label">Jenis Kelamin</label>
                  <select value={editForm.gender} onChange={e => setEditForm({ ...editForm, gender: e.target.value })} className="k-select">
                    <option value="">-</option>
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">Tempat Lahir</label>
                  <input type="text" value={editForm.bornPlace} onChange={e => setEditForm({ ...editForm, bornPlace: e.target.value })} className="k-input" />
                </div>
                <div>
                  <label className="k-label">Tanggal Lahir</label>
                  <input type="date" value={editForm.birthDate} onChange={e => setEditForm({ ...editForm, birthDate: e.target.value })} className="k-input" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="k-label">Tinggi Badan (cm)</label>
                  <input
                    type="number"
                    value={editForm.heightCm}
                    onChange={e => setEditForm({ ...editForm, heightCm: e.target.value })}
                    className="k-input"
                  />
                </div>
                <div>
                  <label className="k-label">Berat Badan (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.weightKg}
                    onChange={e => setEditForm({ ...editForm, weightKg: e.target.value })}
                    className="k-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">Nama Ibu</label>
                  <input type="text" value={editForm.motherName} onChange={e => setEditForm({ ...editForm, motherName: e.target.value })} className="k-input" />
                </div>
                <div>
                  <label className="k-label">Nama Ayah</label>
                  <input type="text" value={editForm.fatherName} onChange={e => setEditForm({ ...editForm, fatherName: e.target.value })} className="k-input" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="k-label">No. HP Orang Tua</label>
                  <input type="text" value={editForm.parentPhone} onChange={e => setEditForm({ ...editForm, parentPhone: e.target.value })} className="k-input" />
                </div>
                <div>
                  <label className="k-label">Alamat</label>
                  <input type="text" value={editForm.address} onChange={e => setEditForm({ ...editForm, address: e.target.value })} className="k-input" />
                </div>
              </div>

              <div>
                <label className="k-label">Minat / Hobi Anak</label>
                <input
                  type="text"
                  value={editForm.hobby}
                  onChange={e => setEditForm({ ...editForm, hobby: e.target.value })}
                  className="k-input"
                />
              </div>

              <div>
                <label className="k-label">Catatan Kesehatan / Alergi</label>
                <input
                  type="text"
                  value={editForm.healthNotes}
                  onChange={e => setEditForm({ ...editForm, healthNotes: e.target.value })}
                  className="k-input"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setEditStudent(null)} className="btn-k btn-k-ghost flex-1">
                  Batal
                </button>
                <button type="submit" className="btn-k btn-k-primary flex-1">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

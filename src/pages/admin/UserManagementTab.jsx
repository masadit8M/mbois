import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GraduationCap, Users, Baby, KeyRound, Pencil, Trash2, X, Check } from 'lucide-react';

// ─── Tab Admin: Tambah Akun Guru / Orang Tua / Identitas Anak ───
// Semua akun baru mengikuti cabang aktif admin (atau cabang kelas yang dipilih),
// dan otomatis tersambung ke workflow dashboard masing-masing role.
export default function UserManagementTab() {
  const {
    classList, parents, childrenList, teachers,
    userAccounts, addTeacherAccount, addParentAccount, addChildAccount,
    addPrincipalAccount,
    updateUserAccount, deleteUserAccount,
    currentBranch,
    showToast
  } = useApp();

  const [roleSeg, setRoleSeg] = useState('guru'); // 'guru' | 'ortu' | 'anak'

  // ── Edit akun (inline di daftar "Akun Terdaftar") ──
  const [editAccId, setEditAccId] = useState(null);
  const [eName, setEName] = useState('');
  const [eUsername, setEUsername] = useState('');
  const [ePassword, setEPassword] = useState('');
  const [eClassId, setEClassId] = useState('');      // guru: kelas tanggung jawaban
  const [eChildIds, setEChildIds] = useState([]);    // ortu: daftar anak tertaut

  const startEdit = (acc) => {
    setEditAccId(acc.id);
    setEName(acc.name || acc.username);
    setEUsername(acc.username);
    setEPassword(''); // kosong = password tidak diubah
    const linkedTeacher = acc.role === 'teacher' ? teachers.find(t => t.id === acc.userId) : null;
    const linkedParent = acc.role === 'parent' ? parents.find(p => p.id === acc.userId) : null;
    setEClassId(linkedTeacher?.homeroomClassId || '');
    setEChildIds(linkedParent?.childIds ? [...linkedParent.childIds] : []);
  };

  const handleEditSubmit = async (acc) => {
    const ok = await updateUserAccount(acc.id, {
      name: eName, username: eUsername, password: ePassword || null,
      homeroomClassId: acc.role === 'teacher' ? eClassId : undefined,
      childIds: acc.role === 'parent' ? eChildIds : undefined
    });
    if (ok) setEditAccId(null);
  };

  const handleDelete = (acc) => {
    if (window.confirm(
      `Hapus akun "${acc.username}" (${acc.name || acc.username})?\n\n` +
      (acc.role === 'teacher'
        ? 'Profil guru terkait juga dihapus & posisi wali kelasnya dikosongkan.'
        : acc.role === 'parent'
          ? 'Profil orang tua terkait juga dihapus & tautan ke anak-anaknya dilepas.'
          : acc.role === 'principal'
            ? 'Akun kepala sekolah akan dihapus.'
            : 'Akun admin akan dihapus.')
    )) {
      deleteUserAccount(acc.id);
    }
  };

  // ── Form Guru / Kepala Sekolah ──
  const [tRole, setTRole] = useState('teacher'); // 'teacher' | 'principal'
  const [tName, setTName] = useState('');
  const [tTitle, setTTitle] = useState('Wali Kelas');
  const [tPhone, setTPhone] = useState('');
  const [tClassId, setTClassId] = useState('');
  const [tUsername, setTUsername] = useState('');
  const [tPassword, setTPassword] = useState('');

  // ── Form Orang Tua ──
  const [pName, setPName] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pJob, setPJob] = useState('');
  const [pUsername, setPUsername] = useState('');
  const [pPassword, setPPassword] = useState('');
  const [pChildIds, setPChildIds] = useState([]);

  // ── Form Anak ──
  const [cName, setCName] = useState('');
  const [cNickname, setCNickname] = useState('');
  const [cBirth, setCBirth] = useState('');
  const [cClassId, setCClassId] = useState('');
  const [cHobby, setCHobby] = useState('');
  const [parentMode, setParentMode] = useState('existing'); // 'existing' | 'new'
  const [cParentId, setCParentId] = useState('');
  const [npName, setNpName] = useState('');
  const [npPhone, setNpPhone] = useState('');
  const [npUsername, setNpUsername] = useState('');
  const [npPassword, setNpPassword] = useState('');

  const handleAddTeacher = (e) => {
    e.preventDefault();
    // Role Kepala Sekolah: akun principal tanpa profil guru/wali kelas
    if (tRole === 'principal') {
      const ok = addPrincipalAccount({ name: tName, username: tUsername, password: tPassword });
      if (ok) { setTName(''); setTUsername(''); setTPassword(''); }
      return;
    }
    const ok = addTeacherAccount({
      name: tName, roleTitle: tTitle, phone: tPhone,
      homeroomClassId: tClassId || null, username: tUsername, password: tPassword
    });
    if (ok) { setTName(''); setTPhone(''); setTClassId(''); setTUsername(''); setTPassword(''); }
  };

  const handleAddParent = (e) => {
    e.preventDefault();
    const ok = addParentAccount({
      name: pName, phone: pPhone, occupation: pJob,
      username: pUsername, password: pPassword, childIds: pChildIds
    });
    if (ok) { setPName(''); setPPhone(''); setPJob(''); setPUsername(''); setPPassword(''); setPChildIds([]); }
  };

  const handleAddChild = (e) => {
    e.preventDefault();
    let parentId = cParentId;
    if (parentMode === 'new') {
      parentId = addParentAccount({
        name: npName, phone: npPhone, occupation: '',
        username: npUsername, password: npPassword, childIds: []
      });
      if (!parentId) return;
    }
    if (!parentId) {
      showToast('Pilih orang tua, atau buat akun orang tua baru.', 'error');
      return;
    }
    const ok = addChildAccount({
      name: cName, nickname: cNickname, birthDate: cBirth,
      classId: cClassId, parentId, hobby: cHobby
    });
    if (ok) {
      setCName(''); setCNickname(''); setCBirth(''); setCClassId(''); setCHobby('');
      setCParentId(''); setNpName(''); setNpPhone(''); setNpUsername(''); setNpPassword('');
    }
  };

  const toggleChildPick = (id) =>
    setPChildIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const roleBadge = (role) =>
    role === 'teacher' ? 'bg-indigo-100 text-indigo-700'
    : role === 'parent' ? 'bg-pink-100 text-pink-700'
    : role === 'principal' ? 'bg-emerald-100 text-emerald-700'
    : 'bg-amber-100 text-amber-700';

  const segBtn = (id, label, icon) => (
    <button
      key={id}
      onClick={() => setRoleSeg(id)}
      className={`px-3 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all ${roleSeg === id ? 'text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
      style={roleSeg === id ? { background: 'linear-gradient(135deg,#EE43A6,#7B2FBE)' } : {}}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Segment: jenis akun */}
      <div className="k-card">
        <div className="k-card-body">
          <h2 className="font-black text-slate-900 text-sm flex items-center gap-2 mb-3">
            <KeyRound size={16} className="text-purple-600" /> Tambah Username &amp; Password Baru
          </h2>
          <div className="flex gap-2 flex-wrap">
            {segBtn('guru', 'Guru', <GraduationCap size={14} />)}
            {segBtn('ortu', 'Orang Tua', <Users size={14} />)}
            {segBtn('anak', 'Anak', <Baby size={14} />)}
          </div>
          <p className="text-[10px] text-slate-400 font-bold mt-3 leading-relaxed">
            💡 Cabang ditentukan otomatis: guru mengikuti kelas yang diampu, orang tua &amp; anak
            mengikuti cabang aktif yang dipilih di atas. Laporan guru tentang ananda akan otomatis
            masuk ke dashboard orang tuanya.
          </p>
        </div>
      </div>

      {/* ── Form: Guru / Kepala Sekolah ── */}
      {roleSeg === 'guru' && (
        <div className="k-card">
          <div className="k-card-body space-y-3">
            <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <GraduationCap size={16} className={tRole === 'principal' ? 'text-emerald-600' : 'text-indigo-600'} />
              {tRole === 'principal' ? 'Akun Kepala Sekolah Baru' : 'Akun Guru Baru'}
            </h2>
            {/* Pilihan role: Guru / Kepala Sekolah */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTRole('teacher')}
                className={`flex-1 px-3 py-2 rounded-2xl text-[11px] font-black ${tRole === 'teacher' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                👩‍🏫 Guru
              </button>
              <button
                type="button"
                onClick={() => setTRole('principal')}
                className={`flex-1 px-3 py-2 rounded-2xl text-[11px] font-black ${tRole === 'principal' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                🎓 Kepala Sekolah
              </button>
            </div>
            <form onSubmit={handleAddTeacher} className="space-y-3">
              <input
                className="k-input text-xs"
                placeholder={tRole === 'principal' ? 'Nama lengkap kepala sekolah (mis. Bunda Dewi, M.Pd) *' : 'Nama lengkap guru (mis. Bunda Dewi, S.Pd) *'}
                value={tName} onChange={e => setTName(e.target.value)} required
              />
              {tRole === 'teacher' && (
                <>
                  <input className="k-input text-xs" placeholder="Jabatan (mis. Wali Kelas TK-A)" value={tTitle} onChange={e => setTTitle(e.target.value)} />
                  <input className="k-input text-xs" placeholder="No. HP" value={tPhone} onChange={e => setTPhone(e.target.value)} />
                  <select className="k-input text-xs" value={tClassId} onChange={e => setTClassId(e.target.value)}>
                    <option value="">— Tanpa jadi wali kelas —</option>
                    {classList.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.ageRange}){c.homeroomTeacherId ? ' — sudah ada wali' : ''}
                      </option>
                    ))}
                  </select>
                </>
              )}
              {tRole === 'principal' && (
                <p className="text-[10px] text-emerald-600 font-bold bg-emerald-50 rounded-2xl px-3 py-2">
                  Akun kepala sekolah dibuat di cabang aktif dan langsung mendapat dashboard Kepala Sekolah (share Prota, adaptasi kurikulum, pipeline tugas, monitoring guru).
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <input className="k-input text-xs" placeholder="Username *" value={tUsername} onChange={e => setTUsername(e.target.value)} required />
                <input className="k-input text-xs" placeholder="Password *" value={tPassword} onChange={e => setTPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn-k btn-k-primary btn-k-sm w-full">
                {tRole === 'principal' ? '＋ Buat Akun Kepala Sekolah' : '＋ Buat Akun Guru'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Form: Orang Tua ── */}
      {roleSeg === 'ortu' && (
        <div className="k-card">
          <div className="k-card-body space-y-3">
            <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Users size={16} className="text-pink-600" /> Akun Orang Tua Baru
            </h2>
            <form onSubmit={handleAddParent} className="space-y-3">
              <input className="k-input text-xs" placeholder="Nama orang tua (mis. Ibu Nadia) *" value={pName} onChange={e => setPName(e.target.value)} required />
              <div className="grid grid-cols-2 gap-2">
                <input className="k-input text-xs" placeholder="No. HP" value={pPhone} onChange={e => setPPhone(e.target.value)} />
                <input className="k-input text-xs" placeholder="Pekerjaan" value={pJob} onChange={e => setPJob(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input className="k-input text-xs" placeholder="Username *" value={pUsername} onChange={e => setPUsername(e.target.value)} required />
                <input className="k-input text-xs" placeholder="Password *" value={pPassword} onChange={e => setPPassword(e.target.value)} required />
              </div>
              <div>
                <p className="text-[11px] font-black text-slate-600 mb-2">Tautkan ananda (laporan akan masuk ke dashboard orang tua ini):</p>
                {childrenList.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-bold">Belum ada murid di cabang ini. Daftarkan anak terlebih dahulu di tab "Anak".</p>
                ) : (
                  <div className="space-y-1.5">
                    {childrenList.map(c => (
                      <label key={c.id} className="flex items-center gap-2 bg-slate-50 rounded-2xl p-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pChildIds.includes(c.id)}
                          onChange={() => toggleChildPick(c.id)}
                          className="w-4 h-4 accent-purple-600"
                        />
                        <img src={c.photo} alt={c.name} className="w-7 h-7 rounded-lg object-cover" />
                        <span className="text-xs font-black text-slate-800 flex-1 truncate">{c.nickname || c.name}</span>
                        <span className="text-[10px] text-purple-600 font-bold">{c.class}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <button type="submit" className="btn-k btn-k-primary btn-k-sm w-full">＋ Buat Akun Orang Tua</button>
            </form>
          </div>
        </div>
      )}

      {/* ── Form: Anak ── */}
      {roleSeg === 'anak' && (
        <div className="k-card">
          <div className="k-card-body space-y-3">
            <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Baby size={16} className="text-amber-600" /> Identitas Ananda Baru
            </h2>
            <form onSubmit={handleAddChild} className="space-y-3">
              <input className="k-input text-xs" placeholder="Nama lengkap ananda *" value={cName} onChange={e => setCName(e.target.value)} required />
              <div className="grid grid-cols-2 gap-2">
                <input className="k-input text-xs" placeholder="Nama panggilan" value={cNickname} onChange={e => setCNickname(e.target.value)} />
                <input className="k-input text-xs" type="date" value={cBirth} onChange={e => setCBirth(e.target.value)} />
              </div>
              <select className="k-input text-xs" value={cClassId} onChange={e => setCClassId(e.target.value)} required>
                <option value="">— Pilih kelas (menentukan cabang) * —</option>
                {classList.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.ageRange})</option>
                ))}
              </select>
              <input className="k-input text-xs" placeholder="Hobby / minat ananda" value={cHobby} onChange={e => setCHobby(e.target.value)} />

              {/* Orang tua: pakai akun existing, atau buat baru sekaligus */}
              <div>
                <p className="text-[11px] font-black text-slate-600 mb-2">Akun orang tua:</p>
                <div className="flex gap-2 mb-2">
                  <button type="button" onClick={() => setParentMode('existing')}
                    className={`flex-1 px-3 py-2 rounded-2xl text-[11px] font-black ${parentMode === 'existing' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    Pilih yang sudah ada
                  </button>
                  <button type="button" onClick={() => setParentMode('new')}
                    className={`flex-1 px-3 py-2 rounded-2xl text-[11px] font-black ${parentMode === 'new' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    Buat akun baru
                  </button>
                </div>
                {parentMode === 'existing' ? (
                  <select className="k-input text-xs" value={cParentId} onChange={e => setCParentId(e.target.value)}>
                    <option value="">— Pilih orang tua —</option>
                    {parents.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (anak: {(p.childIds || []).length})</option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-2 bg-purple-50 rounded-2xl p-3">
                    <input className="k-input text-xs" placeholder="Nama orang tua *" value={npName} onChange={e => setNpName(e.target.value)} />
                    <input className="k-input text-xs" placeholder="No. HP orang tua" value={npPhone} onChange={e => setNpPhone(e.target.value)} />
                    <div className="grid grid-cols-2 gap-2">
                      <input className="k-input text-xs" placeholder="Username ortu *" value={npUsername} onChange={e => setNpUsername(e.target.value)} />
                      <input className="k-input text-xs" placeholder="Password ortu *" value={npPassword} onChange={e => setNpPassword(e.target.value)} />
                    </div>
                    <p className="text-[10px] text-purple-500 font-bold">Akun orang tua langsung dibuat di cabang kelas yang dipilih &amp; otomatis tertaut ke ananda ini.</p>
                  </div>
                )}
              </div>
              <button type="submit" className="btn-k btn-k-primary btn-k-sm w-full">＋ Daftarkan Ananda</button>
            </form>
          </div>
        </div>
      )}

      {/* Daftar akun cabang aktif */}
      <div className="k-card">
        <div className="k-card-body space-y-2">
          <h2 className="font-black text-slate-900 text-sm mb-2">
            Akun Terdaftar — {currentBranch?.shortName || currentBranch?.name || 'Cabang Ini'} ({userAccounts.length})
          </h2>
          <p className="text-[10px] text-slate-400 font-bold">
            Daftar ini hanya menampilkan akun milik cabang <b>{currentBranch?.shortName || 'aktif'}</b>. Akun cabang lain? Pindah cabang lewat switcher di atas. Gunakan ✏️ untuk edit, 🗑️ untuk hapus.
          </p>
          {userAccounts.map(acc => (
            <div key={acc.id} className="p-3 bg-slate-50 rounded-2xl">
              {editAccId === acc.id ? (
                /* ── Form edit inline ── */
                <form
                  onSubmit={(e) => { e.preventDefault(); handleEditSubmit(acc); }}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-purple-600 uppercase tracking-wide">Edit akun</span>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${roleBadge(acc.role)}`}>
                      {acc.role === 'teacher' ? 'Guru' : acc.role === 'parent' ? 'Ortu' : acc.role === 'principal' ? 'Kepsek' : 'Admin'}
                    </span>
                  </div>
                  <input className="k-input text-xs" placeholder="Nama tampilan" value={eName} onChange={e => setEName(e.target.value)} />
                  <input className="k-input text-xs" placeholder="Username *" value={eUsername} onChange={e => setEUsername(e.target.value)} required />
                  <input
                    className="k-input text-xs"
                    type="text"
                    placeholder="Password baru (kosongkan jika tidak diubah)"
                    value={ePassword}
                    onChange={e => setEPassword(e.target.value)}
                  />

                  {/* Guru: pindah kelas tanggung jawaban */}
                  {acc.role === 'teacher' && (
                    <div>
                      <p className="text-[11px] font-black text-slate-600 mb-1.5">Kelas tanggung jawaban (wali kelas):</p>
                      <select className="k-input text-xs" value={eClassId} onChange={e => setEClassId(e.target.value)}>
                        <option value="">— Tanpa jadi wali kelas —</option>
                        {classList.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.ageRange}){c.homeroomTeacherId && c.homeroomTeacherId !== acc.userId ? ' — wali: guru lain (akan diganti)' : ''}
                          </option>
                        ))}
                      </select>
                      <p className="text-[10px] text-purple-500 font-bold mt-1">Ganti kelas → dashboard guru &amp; daftar anaknya otomatis mengikuti kelas baru.</p>
                    </div>
                  )}

                  {/* Ortu: atur tautan anak */}
                  {acc.role === 'parent' && (
                    <div>
                      <p className="text-[11px] font-black text-slate-600 mb-1.5">Anak yang tertaut ke ortu ini:</p>
                      {childrenList.length === 0 ? (
                        <p className="text-[10px] text-slate-400 font-bold">Belum ada murid di cabang ini.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {childrenList.map(c => (
                            <label key={c.id} className="flex items-center gap-2 bg-white rounded-2xl p-2 cursor-pointer border border-slate-100">
                              <input
                                type="checkbox"
                                checked={eChildIds.includes(c.id)}
                                onChange={() => setEChildIds(prev => (prev.includes(c.id) ? prev.filter(x => x !== c.id) : [...prev, c.id]))}
                                className="w-4 h-4 accent-purple-600"
                              />
                              <img src={c.photo} alt={c.name} className="w-7 h-7 rounded-lg object-cover" />
                              <span className="text-xs font-black text-slate-800 flex-1 truncate">{c.nickname || c.name}</span>
                              <span className="text-[10px] text-purple-600 font-bold">{c.class}</span>
                            </label>
                          ))}
                        </div>
                      )}
                      <p className="text-[10px] text-purple-500 font-bold mt-1">Centang/hilangkan centang untuk menautkan/melepas anak dari ortu ini.</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-1">
                      <Check size={14} /> Simpan
                    </button>
                    <button type="button" onClick={() => setEditAccId(null)} className="btn-k btn-k-ghost btn-k-sm flex-1">
                      <X size={14} /> Batal
                    </button>
                  </div>
                </form>
              ) : (
                /* ── Baris akun biasa ── */
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-black text-xs flex-shrink-0">
                    {(acc.name || acc.username).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-900 truncate">{acc.name || acc.username}</p>
                    <p className="text-[10px] font-bold text-slate-400 truncate">
                      🔑 @{acc.username} • {/^[a-f0-9]{64}$/i.test(String(acc.password || '')) ? 'Terenkripsi SHA-256' : 'Aktif'}
                    </p>
                  </div>
                  <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase ${roleBadge(acc.role)}`}>
                    {acc.role === 'teacher' ? 'Guru' : acc.role === 'parent' ? 'Ortu' : acc.role === 'principal' ? 'Kepsek' : 'Admin'}
                  </span>
                  <button
                    onClick={() => startEdit(acc)}
                    title="Edit akun / reset password"
                    className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0 hover:bg-purple-200 transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  {acc.role !== 'superadmin' && (
                    <button
                      onClick={() => handleDelete(acc)}
                      title="Hapus akun"
                      className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0 hover:bg-rose-200 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
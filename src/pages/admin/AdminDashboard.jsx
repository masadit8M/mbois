import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Users, Megaphone, Image as ImageIcon, PlusCircle, Trash2, Pencil, ShieldCheck } from 'lucide-react';
import UserManagementTab from './UserManagementTab';
import BroadcastTab from './BroadcastTab';
import MediaPicker from '../../components/MediaPicker';

export default function AdminDashboard() {
  const {
    currentBranch,
    branchPrincipal,
    teachers,
    parents,
    childrenList,
    broadcasts,
    runningTexts, addRunningText, toggleRunningText, deleteRunningText,
    schoolGallery, addGalleryMedia, updateGalleryMedia, deleteGalleryMedia,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [newTickerText, setNewTickerText] = useState('');
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState('KBM');
  const [galFiles, setGalFiles] = useState([]);
  const [galBusy, setGalBusy] = useState(false);
  const [editGalId, setEditGalId] = useState(null);

  const handleAddTicker = (e) => {
    e.preventDefault();
    if (!newTickerText.trim()) return;
    addRunningText(newTickerText);
    setNewTickerText('');
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    if (!galTitle.trim()) return;
    if (editGalId) {
      updateGalleryMedia(editGalId, { title: galTitle.trim(), category: galCategory });
      setEditGalId(null);
      setGalTitle('');
      setGalFiles([]);
      return;
    }
    setGalBusy(true);
    await addGalleryMedia(galTitle, galCategory, galFiles[0] || '');
    setGalBusy(false);
    setGalTitle('');
    setGalFiles([]);
  };

  const startEditGal = (g) => {
    setEditGalId(g.id);
    setGalTitle(g.title || '');
    setGalCategory(g.category || 'KBM');
    setGalFiles([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs = [
    { id: 'overview',  label: 'Ringkasan' },
    { id: 'users',     label: 'Pengguna' },
    { id: 'broadcast', label: `Broadcast (${broadcasts.length})` },
    { id: 'ticker',    label: `Running Text (${runningTexts.length})` },
    { id: 'gallery',   label: `Galeri (${schoolGallery.length})` },
  ];

  return (
    <div className="pb-6">
      <div className="page-header">
        <span className="text-pink-200 text-xs font-black uppercase tracking-wider">
          MBOIS Superadmin • {currentBranch?.name || 'KB-TK Arjuna'}
        </span>
        <h1 className="text-white font-black text-xl mt-1">Dashboard Pengelola MBOIS</h1>
        <p className="text-pink-100 text-xs font-semibold mt-1">
          Kelola akun Kepsek, Guru, Orang Tua, Siswa, Pengumuman &amp; Galeri per cabang
        </p>

        <div className="flex gap-3 mt-5">
          <div className="stat-badge flex-1" style={{ background: '#10b981' }}>
            <span className="stat-num">{teachers.length}</span>
            <span className="stat-lbl">GURU</span>
          </div>
          <div className="stat-badge flex-1" style={{ background: '#3b82f6' }}>
            <span className="stat-num">{childrenList.length}</span>
            <span className="stat-lbl">SISWA</span>
          </div>
          <div className="stat-badge flex-1" style={{ background: '#f59e0b' }}>
            <span className="stat-num">{parents.length}</span>
            <span className="stat-lbl">ORANG TUA</span>
          </div>
          <div className="stat-badge flex-1" style={{ background: '#EE43A6' }}>
            <span className="stat-num">{broadcasts.length}</span>
            <span className="stat-lbl">BROADCAST</span>
          </div>
        </div>
      </div>

      <div className="section-body">
        {/* Pintasan Cepat ke Modul Aktif */}
        <div className="k-card">
          <div className="k-card-body">
            <h2 className="font-black text-slate-900 text-sm mb-2">🧭 Akses Cepat Modul MBOIS</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Link to="/principal/dashboard" className="btn-k btn-k-primary btn-k-sm no-underline">📚 Kurikulum &amp; RPM</Link>
              <Link to="/students" className="btn-k btn-k-ghost btn-k-sm no-underline">👧 Data Siswa</Link>
              <Link to="/reports" className="btn-k btn-k-ghost btn-k-sm no-underline">📄 Laporan e-Rapor</Link>
              <Link to="/gallery" className="btn-k btn-k-ghost btn-k-sm no-underline">🖼️ Galeri Cloud</Link>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="k-card">
          <div className="flex overflow-x-auto gap-1 p-1">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-black whitespace-nowrap transition-all ${
                  activeTab === t.id
                    ? 'text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}
                style={activeTab === t.id ? { background: 'linear-gradient(135deg,#EE43A6,#7B2FBE)' } : {}}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab: Ringkasan */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <h2 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <ShieldCheck size={18} className="text-emerald-600" /> Kepala Sekolah &amp; Guru — {currentBranch?.shortName}
                </h2>
                {branchPrincipal && (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white font-black flex items-center justify-center flex-shrink-0">
                      {branchPrincipal.name?.charAt(0) || 'K'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-slate-900 text-sm truncate">{branchPrincipal.name}</p>
                      <p className="text-xs text-emerald-700 font-bold">Kepala Sekolah • @{branchPrincipal.username}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  {teachers.map(t => (
                    <div key={t.id} className="flex items-center gap-3">
                      <img src={t.photo} alt={t.name} className="w-10 h-10 rounded-2xl object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-slate-900 text-sm truncate">{t.name}</p>
                        <p className="text-xs text-purple-600 font-bold">{t.roleTitle} • {t.class}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold flex-shrink-0">{t.phone}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="k-card">
              <div className="k-card-body">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="font-black text-slate-900 text-base flex items-center gap-2">
                    <Users size={18} className="text-pink-600" /> Daftar Siswa Aktif ({childrenList.length})
                  </h2>
                  <button
                    onClick={() => setActiveTab('users')}
                    className="btn-k btn-k-primary btn-k-sm"
                    style={{ flexShrink: 0 }}
                  >
                    <PlusCircle size={14} /> Kelola Akun
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {childrenList.map(c => {
                    const ortu = parents.find(p => p.id === c.parentId || (p.childIds || []).includes(c.id));
                    return (
                      <div key={c.id} className="flex items-center gap-2.5 bg-slate-50 rounded-2xl p-2.5">
                        <img src={c.photo} alt={c.name} className="w-9 h-9 rounded-xl object-cover flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-black text-slate-900 truncate">{c.name}</p>
                          <p className="text-[10px] text-purple-600 font-bold">{c.class}</p>
                          {ortu
                            ? <p className="text-[10px] text-pink-600 font-bold truncate">👨‍👩‍👧 {ortu.name}</p>
                            : <p className="text-[10px] text-rose-500 font-bold">⚠️ belum ditautkan ke ortu</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && <UserManagementTab />}
        {activeTab === 'broadcast' && <BroadcastTab />}

        {/* Tab: Running Text */}
        {activeTab === 'ticker' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body">
                <h2 className="font-black text-slate-900 text-sm mb-3 flex items-center gap-2">
                  <Megaphone size={16} className="text-purple-600" /> Tambah Running Text Pengumuman
                </h2>
                <form onSubmit={handleAddTicker} className="flex gap-2">
                  <input
                    type="text"
                    value={newTickerText}
                    onChange={e => setNewTickerText(e.target.value)}
                    placeholder="Tulis pengumuman berjalan di atas Navbar..."
                    className="k-input flex-1 text-xs"
                    required
                  />
                  <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-shrink-0">+ Tambah</button>
                </form>
              </div>
            </div>
            <div className="k-card">
              <div className="k-card-body space-y-2">
                <h2 className="font-black text-slate-900 text-sm mb-2">Daftar Running Text ({runningTexts.length})</h2>
                {runningTexts.length === 0 ? (
                  <p className="text-xs font-bold text-slate-400 text-center py-4">Belum ada running text.</p>
                ) : (
                  runningTexts.map(rt => (
                    <div key={rt.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                      <span className="flex-1 text-xs font-semibold text-slate-800">{rt.text}</span>
                      <button
                        onClick={() => toggleRunningText(rt.id)}
                        className={`text-[10px] font-black px-3 py-1 rounded-full flex-shrink-0 ${rt.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}
                      >
                        {rt.isActive ? 'Aktif' : 'Non-Aktif'}
                      </button>
                      <button onClick={() => deleteRunningText(rt.id)} className="text-rose-400 hover:text-rose-600 flex-shrink-0">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Galeri */}
        {activeTab === 'gallery' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
                  <ImageIcon size={16} className="text-purple-600" />
                  {editGalId ? 'Ubah Info Media Galeri' : 'Upload Foto ke Galeri Cloud'}
                </h2>
                <form onSubmit={handleAddGallery} className="space-y-3">
                  <input
                    type="text"
                    value={galTitle}
                    onChange={e => setGalTitle(e.target.value)}
                    placeholder="Judul / keterangan foto..."
                    className="k-input text-xs"
                    required
                  />
                  <select value={galCategory} onChange={e => setGalCategory(e.target.value)} className="k-input text-xs">
                    <option value="KBM">Kegiatan Belajar (KBM)</option>
                    <option value="Hasil Karya">Hasil Karya Siswa</option>
                    <option value="Event">Event Sekolah</option>
                    <option value="Fasilitas">Fasilitas Sekolah</option>
                    <option value="Prestasi">Prestasi &amp; Piala</option>
                  </select>
                  {!editGalId && (
                    <MediaPicker
                      files={galFiles}
                      onChange={setGalFiles}
                      max={1}
                      label="Pilih Foto"
                      hint="Foto dikompresi otomatis sebelum disimpan ke cloud storage."
                    />
                  )}
                  <div className="flex gap-2">
                    {editGalId && (
                      <button
                        type="button"
                        onClick={() => { setEditGalId(null); setGalTitle(''); setGalFiles([]); }}
                        className="btn-k btn-k-ghost btn-k-sm flex-1"
                      >
                        Batal
                      </button>
                    )}
                    <button type="submit" disabled={galBusy} className="btn-k btn-k-primary btn-k-sm flex-1">
                      {galBusy ? 'Mengunggah…' : editGalId ? 'Simpan Perubahan' : 'Upload ke Galeri'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="k-card">
              <div className="k-card-body space-y-2">
                <h2 className="font-black text-slate-900 text-sm mb-2">Media Galeri Cabang ({schoolGallery.length})</h2>
                {schoolGallery.length === 0 ? (
                  <p className="text-xs font-bold text-slate-400 text-center py-4">Belum ada foto di galeri cabang ini.</p>
                ) : (
                  schoolGallery.map(g => (
                    <div key={g.id} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-2xl">
                      {g.mediaUrl && (
                        <img src={g.mediaUrl} alt={g.title} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate">{g.title}</p>
                        <p className="text-[10px] font-bold text-purple-600">{g.category}</p>
                      </div>
                      <button onClick={() => startEditGal(g)} className="text-purple-500 hover:text-purple-700">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => deleteGalleryMedia(g.id)} className="text-rose-400 hover:text-rose-600">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

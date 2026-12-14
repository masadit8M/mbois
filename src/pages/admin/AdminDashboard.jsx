import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Users, Megaphone, Calendar, Award, Image as ImageIcon, PlusCircle, Trash2, Pencil } from 'lucide-react';
import UserManagementTab from './UserManagementTab';
import BroadcastTab from './BroadcastTab';
import MediaPicker from '../../components/MediaPicker';

export default function AdminDashboard() {
  const {
    teachers, parents, childrenList,
    runningTexts, addRunningText, toggleRunningText, deleteRunningText,
    schoolEvents, addSchoolEvent, updateSchoolEvent, deleteSchoolEvent,
    achievements, addAchievement, updateAchievement, deleteAchievement,
    schoolGallery, addGalleryMedia, updateGalleryMedia, deleteGalleryMedia,
    dailySchedules, addDailySchedule, updateDailySchedule, deleteDailySchedule,
    snackMenus, addSnackMenu, updateSnackMenu, deleteSnackMenu
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [newTickerText, setNewTickerText] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState('Kegiatan Keagamaan');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [editEventId, setEditEventId] = useState(null);
  const [achTitle, setAchTitle] = useState('');
  const [achWinner, setAchWinner] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [editAchId, setEditAchId] = useState(null);
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState('Fasilitas');
  const [galFiles, setGalFiles] = useState([]);
  const [galBusy, setGalBusy] = useState(false);
  const [editGalId, setEditGalId] = useState(null);
  // Jadwal harian & menu snack
  const [schedForm, setSchedForm] = useState({ time: '', activity: '', location: '' });
  const [editSchedId, setEditSchedId] = useState(null);
  const [snackForm, setSnackForm] = useState({ day: 'Senin', menu: '', note: '' });
  const [editSnackId, setEditSnackId] = useState(null);

  const handleAddTicker = (e) => { e.preventDefault(); if (!newTickerText.trim()) return; addRunningText(newTickerText); setNewTickerText(''); };

  // Event: tambah baru ATAU simpan koreksi (bila editEventId terisi)
  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    const payload = {
      title: eventTitle.trim(), category: eventCategory,
      eventDate: eventDate || new Date().toISOString().split('T')[0],
      location: eventLocation, description: eventDesc,
      bannerUrl: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=800&auto=format&fit=crop&q=80'
    };
    if (editEventId) {
      updateSchoolEvent(editEventId, payload);
      setEditEventId(null);
    } else {
      addSchoolEvent({ ...payload, gallery: [] });
    }
    setEventTitle(''); setEventDesc(''); setEventLocation(''); setEventDate('');
  };

  const startEditEvent = (ev) => {
    setEditEventId(ev.id);
    setEventTitle(ev.title || '');
    setEventCategory(ev.category || 'Kegiatan Keagamaan');
    setEventDate(ev.eventDate || '');
    setEventLocation(ev.location || '');
    setEventDesc(ev.description || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddAch = (e) => {
    e.preventDefault();
    if (!achTitle.trim()) return;
    const payload = {
      title: achTitle.trim(), winnerName: achWinner, description: achDesc,
      date: new Date().toISOString().split('T')[0],
      trophyPhoto: 'https://images.unsplash.com/photo-1569517282132-25d22f4573e6?w=400&auto=format&fit=crop&q=80'
    };
    if (editAchId) {
      updateAchievement(editAchId, payload);
      setEditAchId(null);
    } else {
      addAchievement(payload);
    }
    setAchTitle(''); setAchWinner(''); setAchDesc('');
  };

  const startEditAch = (ach) => {
    setEditAchId(ach.id);
    setAchTitle(ach.title || '');
    setAchWinner(ach.winnerName || '');
    setAchDesc(ach.description || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    if (!galTitle.trim()) return;
    if (editGalId) {
      // Koreksi judul/kategori (foto tetap seperti semula)
      updateGalleryMedia(editGalId, { title: galTitle.trim(), category: galCategory });
      setEditGalId(null);
      setGalTitle(''); setGalFiles([]);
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
    setGalCategory(g.category || 'Fasilitas');
    setGalFiles([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitSchedule = (e) => {
    e.preventDefault();
    if (!schedForm.activity.trim()) return;
    if (editSchedId) {
      updateDailySchedule(editSchedId, schedForm);
      setEditSchedId(null);
    } else {
      addDailySchedule(schedForm);
    }
    setSchedForm({ time: '', activity: '', location: '' });
  };

  const handleSubmitSnack = (e) => {
    e.preventDefault();
    if (!snackForm.menu.trim()) return;
    if (editSnackId) {
      updateSnackMenu(editSnackId, snackForm);
      setEditSnackId(null);
    } else {
      addSnackMenu(snackForm);
    }
    setSnackForm({ day: 'Senin', menu: '', note: '' });
  };

  const tabs = [
    { id: 'overview',      label: 'Ringkasan' },
    { id: 'users',         label: 'Pengguna' },
    { id: 'broadcast',     label: 'Broadcast' },
    { id: 'ticker',        label: 'Pengumuman' },
    { id: 'schedule',      label: `Jadwal (${dailySchedules.length})` },
    { id: 'snack',         label: `Snack (${snackMenus.length})` },
    { id: 'events',        label: 'Kegiatan' },
    { id: 'achievements',  label: 'Prestasi' },
    { id: 'gallery',       label: 'Galeri' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <span className="text-pink-200 text-xs font-black uppercase tracking-wider">MBOIS Admin Console</span>
        <h1 className="text-white font-black text-xl mt-1">Dashboard Pengelola MBOIS</h1>
        <p className="text-pink-100 text-xs font-semibold mt-1">MBOIS — Manajemen Belajar &amp; Operasional Interaktif Sekolah</p>

        {/* Quick Stats */}
        <div className="flex gap-3 mt-5">
          <div className="stat-badge flex-1" style={{ background: '#10b981' }}>
            <span className="stat-num">{teachers.length}</span>
            <span className="stat-lbl">GURU</span>
          </div>
          <div className="stat-badge flex-1" style={{ background: '#3b82f6' }}>
            <span className="stat-num">{childrenList.length}</span>
            <span className="stat-lbl">MURID</span>
          </div>
          <div className="stat-badge flex-1" style={{ background: '#f59e0b' }}>
            <span className="stat-num">{parents.length}</span>
            <span className="stat-lbl">ORANG TUA</span>
          </div>
          <div className="stat-badge flex-1" style={{ background: '#EE43A6' }}>
            <span className="stat-num">{achievements.length}</span>
            <span className="stat-lbl">PRESTASI</span>
          </div>
        </div>
      </div>

      <div className="section-body">
        {/* ── Menu MBOIS (fitur lanjutan) ── */}
        <div className="k-card">
          <div className="k-card-body">
            <h2 className="font-black text-slate-900 text-sm mb-2">🧩 Menu MBOIS</h2>
            <p className="text-[10px] font-bold text-slate-400 mb-2">
              Modul lanjutan untuk guru &amp; kepala sekolah (Kurikulum Merdeka PAUD, supervisi, ekspor Dapodik/BOP).
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/teacher/planning" className="btn-k btn-k-ghost btn-k-sm">🗂️ CP/TP &amp; RPPH</Link>
              <Link to="/teacher/journal" className="btn-k btn-k-ghost btn-k-sm">🕒 Jurnal Mengajar</Link>
              <Link to="/principal/supervision" className="btn-k btn-k-primary btn-k-sm">📊 Supervisi, PKG &amp; KPI</Link>
              <Link to="/export-center" className="btn-k btn-k-primary btn-k-sm">📤 Ekspor, Inventaris &amp; BOP</Link>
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

        {/* Tab: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body">
                <h2 className="font-black text-slate-900 text-base flex items-center gap-2 mb-3">
                  <Users size={18} className="text-purple-600" /> Daftar Guru & Staf ({teachers.length})
                </h2>
                <div className="space-y-3">
                  {teachers.map(t => (
                    <div key={t.id} className="flex items-center gap-3">
                      <img src={t.photo} alt={t.name} className="w-10 h-10 rounded-2xl object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-slate-900 text-sm truncate">{t.name}</p>
                        <p className="text-xs text-purple-600 font-bold">{t.roleTitle}</p>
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
                    <Users size={18} className="text-pink-600" /> Daftar Murid Aktif ({childrenList.length})
                  </h2>
                  <button
                    onClick={() => setActiveTab('users')}
                    className="btn-k btn-k-primary btn-k-sm"
                    style={{ flexShrink: 0 }}
                  >
                    <PlusCircle size={14} /> Kelola Akun
                  </button>
                </div>
                <p className="text-[10px] font-bold text-slate-400 mb-3">
                  Tambah akun <b>Guru</b>, <b>Orang Tua</b>, dan <b>Identitas Anak</b> di tombol “Kelola Akun” —
                  sekaligus menautkan anak ↔ orang tuanya (kiriman guru akan masuk ke dashboard ortu tersebut).
                </p>
                <div className="grid grid-cols-2 gap-2">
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

        {/* Tab: User Management (akun guru / ortu / anak) */}
        {activeTab === 'users' && <UserManagementTab />}

        {/* Tab: Broadcast pengumuman & kegiatan */}
        {activeTab === 'broadcast' && <BroadcastTab />}

        {/* Tab: Ticker */}
        {activeTab === 'ticker' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body">
                <h2 className="font-black text-slate-900 text-sm mb-3 flex items-center gap-2">
                  <Megaphone size={16} className="text-purple-600" /> Tambah Pengumuman Running Text
                </h2>
                <form onSubmit={handleAddTicker} className="flex gap-2">
                  <input type="text" value={newTickerText} onChange={e => setNewTickerText(e.target.value)} placeholder="Tulis pengumuman..." className="k-input flex-1 text-xs" required />
                  <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-shrink-0">+ Tambah</button>
                </form>
              </div>
            </div>
            <div className="k-card">
              <div className="k-card-body space-y-2">
                <h2 className="font-black text-slate-900 text-sm mb-3">Daftar Running Text ({runningTexts.length})</h2>
                {runningTexts.map(rt => (
                  <div key={rt.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                    <span className="flex-1 text-xs font-semibold text-slate-800">{rt.text}</span>
                    <button onClick={() => toggleRunningText(rt.id)} className={`text-[10px] font-black px-3 py-1 rounded-full flex-shrink-0 ${rt.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                      {rt.isActive ? 'Aktif' : 'Non-Aktif'}
                    </button>
                    <button onClick={() => deleteRunningText(rt.id)} className="text-rose-400 hover:text-rose-600 flex-shrink-0"><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Events */}
        {activeTab === 'events' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
                  <Calendar size={16} className="text-purple-600" />
                  {editEventId ? 'Ubah Kegiatan Sekolah' : 'Tambah Kegiatan Sekolah'}
                </h2>
                <form onSubmit={handleAddEvent} className="space-y-3">
                  <input type="text" value={eventTitle} onChange={e => setEventTitle(e.target.value)} placeholder="Judul kegiatan..." className="k-input text-xs" required />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} className="k-input text-xs" />
                    <input type="text" value={eventLocation} onChange={e => setEventLocation(e.target.value)} placeholder="Lokasi..." className="k-input text-xs" />
                  </div>
                  <textarea rows={2} value={eventDesc} onChange={e => setEventDesc(e.target.value)} placeholder="Deskripsi kegiatan..." className="k-input text-xs resize-none" />
                  <div className="flex gap-2">
                    {editEventId && (
                      <button
                        type="button"
                        onClick={() => { setEditEventId(null); setEventTitle(''); setEventDesc(''); setEventLocation(''); setEventDate(''); }}
                        className="btn-k btn-k-ghost btn-k-sm flex-1"
                      >
                        Batal
                      </button>
                    )}
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-1">
                      {editEventId ? 'Simpan Perubahan' : 'Publikasikan Event'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
            <div className="space-y-2">
              {schoolEvents.map(ev => (
                <div key={ev.id} className="k-card">
                  <div className="k-card-body">
                    <span className="text-[10px] font-black text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">{ev.category}</span>
                    <h3 className="font-black text-slate-900 text-sm mt-1">{ev.title}</h3>
                    <p className="text-xs text-slate-500 font-bold mt-0.5">{ev.eventDate} • {ev.location}</p>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => startEditEvent(ev)} className="btn-k btn-k-ghost btn-k-sm flex-1">
                        <Pencil size={13} /> Ubah
                      </button>
                      <button onClick={() => deleteSchoolEvent(ev.id)} className="btn-k btn-k-ghost btn-k-sm flex-1" style={{ color: '#DC2626' }}>
                        <Trash2 size={13} /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Achievements */}
        {activeTab === 'achievements' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <h2 className="font-black text-slate-900 text-sm flex items-center gap-2"><Award size={16} className="text-amber-500" /> {editAchId ? 'Ubah Prestasi' : 'Tambah Prestasi Sekolah'}</h2>
                <form onSubmit={handleAddAch} className="space-y-3">
                  <input type="text" value={achTitle} onChange={e => setAchTitle(e.target.value)} placeholder="Judul prestasi..." className="k-input text-xs" required />
                  <input type="text" value={achWinner} onChange={e => setAchWinner(e.target.value)} placeholder="Nama peraih prestasi..." className="k-input text-xs" />
                  <textarea rows={2} value={achDesc} onChange={e => setAchDesc(e.target.value)} placeholder="Keterangan..." className="k-input text-xs resize-none" />
                  <div className="flex gap-2">
                    {editAchId && (
                      <button
                        type="button"
                        onClick={() => { setEditAchId(null); setAchTitle(''); setAchWinner(''); setAchDesc(''); }}
                        className="btn-k btn-k-ghost btn-k-sm flex-1"
                      >
                        Batal
                      </button>
                    )}
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-1">
                      {editAchId ? 'Simpan Perubahan' : 'Simpan Prestasi'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
            <div className="space-y-2">
              {achievements.map(ach => (
                <div key={ach.id} className="k-card">
                  <div className="k-card-body">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-100 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">🏆</div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-black text-slate-900 text-sm">{ach.title}</h3>
                        {ach.winnerName && <p className="text-xs text-slate-500 font-bold">{ach.winnerName}</p>}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => startEditAch(ach)} className="btn-k btn-k-ghost btn-k-sm flex-1">
                        <Pencil size={13} /> Ubah
                      </button>
                      <button onClick={() => deleteAchievement(ach.id)} className="btn-k btn-k-ghost btn-k-sm flex-1" style={{ color: '#DC2626' }}>
                        <Trash2 size={13} /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Jadwal Harian */}
        {activeTab === 'schedule' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <h2 className="font-black text-slate-900 text-sm">
                  🕐 {editSchedId ? 'Ubah Jadwal Harian' : 'Tambah Jadwal Harian'}
                </h2>
                <form onSubmit={handleSubmitSchedule} className="space-y-3">
                  <input
                    type="text"
                    value={schedForm.time}
                    onChange={e => setSchedForm({ ...schedForm, time: e.target.value })}
                    placeholder="Jam (mis. 07.30 - 08.00)"
                    className="k-input text-xs"
                  />
                  <input
                    type="text"
                    value={schedForm.activity}
                    onChange={e => setSchedForm({ ...schedForm, activity: e.target.value })}
                    placeholder="Nama kegiatan *"
                    className="k-input text-xs"
                    required
                  />
                  <input
                    type="text"
                    value={schedForm.location}
                    onChange={e => setSchedForm({ ...schedForm, location: e.target.value })}
                    placeholder="Lokasi (mis. Halaman Sekolah)"
                    className="k-input text-xs"
                  />
                  <div className="flex gap-2">
                    {editSchedId && (
                      <button
                        type="button"
                        onClick={() => { setEditSchedId(null); setSchedForm({ time: '', activity: '', location: '' }); }}
                        className="btn-k btn-k-ghost btn-k-sm flex-1"
                      >
                        Batal
                      </button>
                    )}
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-1">
                      {editSchedId ? 'Simpan Perubahan' : '+ Tambah Jadwal'}
                    </button>
                  </div>
                </form>
                <p className="text-[10px] text-slate-400 font-bold">
                  Jadwal ini tampil di beranda orang tua pada kartu “Jadwal Hari Ini”.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-black text-slate-900 text-sm">Daftar Jadwal ({dailySchedules.length})</h3>
              {dailySchedules.map(s => (
                <div key={s.id} className="k-card">
                  <div className="k-card-body flex items-center gap-3">
                    <span className="text-[10px] font-black text-purple-700 bg-purple-50 px-2 py-1 rounded-lg flex-shrink-0">{s.time || '—'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-slate-900 text-xs">{s.activity}</p>
                      {s.location && <p className="text-[10px] text-slate-500 font-bold">{s.location}</p>}
                    </div>
                    <button
                      onClick={() => { setEditSchedId(s.id); setSchedForm({ time: s.time || '', activity: s.activity || '', location: s.location || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="text-slate-400 hover:text-purple-600 flex-shrink-0"
                      title="Ubah jadwal"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => deleteDailySchedule(s.id)}
                      className="text-rose-400 hover:text-rose-600 flex-shrink-0"
                      title="Hapus jadwal"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Menu Snack */}
        {activeTab === 'snack' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <h2 className="font-black text-slate-900 text-sm">
                  🍽️ {editSnackId ? 'Ubah Menu Snack' : 'Tambah Menu Snack'}
                </h2>
                <form onSubmit={handleSubmitSnack} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={snackForm.day}
                      onChange={e => setSnackForm({ ...snackForm, day: e.target.value })}
                      className="k-input text-xs"
                    >
                      {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={snackForm.note}
                      onChange={e => setSnackForm({ ...snackForm, note: e.target.value })}
                      placeholder="Catatan gizi (opsional)"
                      className="k-input text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={snackForm.menu}
                    onChange={e => setSnackForm({ ...snackForm, menu: e.target.value })}
                    placeholder="Menu snack * (mis. Bubur Kacang Hijau + Pisang)"
                    className="k-input text-xs"
                    required
                  />
                  <div className="flex gap-2">
                    {editSnackId && (
                      <button
                        type="button"
                        onClick={() => { setEditSnackId(null); setSnackForm({ day: 'Senin', menu: '', note: '' }); }}
                        className="btn-k btn-k-ghost btn-k-sm flex-1"
                      >
                        Batal
                      </button>
                    )}
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-1">
                      {editSnackId ? 'Simpan Perubahan' : '+ Tambah Menu'}
                    </button>
                  </div>
                </form>
                <p className="text-[10px] text-slate-400 font-bold">
                  Menu ini tampil di beranda orang tua pada kartu “Menu Snack Pekan Ini”.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-black text-slate-900 text-sm">Daftar Menu ({snackMenus.length})</h3>
              {snackMenus.map(s => (
                <div key={s.id} className="k-card">
                  <div className="k-card-body flex items-center gap-3">
                    <span className="text-[10px] font-black text-pink-700 bg-pink-50 px-2 py-1 rounded-lg flex-shrink-0 uppercase">{s.day}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-slate-900 text-xs">{s.menu}</p>
                      {s.note && <p className="text-[10px] text-slate-500 font-bold">{s.note}</p>}
                    </div>
                    <button
                      onClick={() => { setEditSnackId(s.id); setSnackForm({ day: s.day || 'Senin', menu: s.menu || '', note: s.note || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="text-slate-400 hover:text-purple-600 flex-shrink-0"
                      title="Ubah menu"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => deleteSnackMenu(s.id)}
                      className="text-rose-400 hover:text-rose-600 flex-shrink-0"
                      title="Hapus menu"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Gallery */}
        {activeTab === 'gallery' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
                  <ImageIcon size={16} className="text-purple-600" />
                  {editGalId ? 'Koreksi Judul / Kategori Galeri' : 'Upload Media ke Cloud'}
                </h2>
                <form onSubmit={handleAddGallery} className="space-y-3">
                  <input type="text" value={galTitle} onChange={e => setGalTitle(e.target.value)} placeholder="Judul foto/dokumentasi..." className="k-input text-xs" required />
                  <select value={galCategory} onChange={e => setGalCategory(e.target.value)} className="k-input text-xs">
                    <option value="Fasilitas">Fasilitas Sekolah</option>
                    <option value="KBM">Kegiatan Belajar (KBM)</option>
                    <option value="Event">Event Sekolah</option>
                    <option value="Prestasi">Prestasi & Piala</option>
                  </select>
                  {!editGalId && (
                    <MediaPicker
                      files={galFiles}
                      onChange={setGalFiles}
                      max={1}
                      label="Foto Galeri"
                      hint="Dikompresi otomatis sebelum diunggah ke Supabase Storage (bucket school-gallery)."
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
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-1" disabled={galBusy}>
                      {editGalId ? 'Simpan Perubahan' : (galBusy ? 'Mengunggah…' : 'Upload ke Cloud Storage')}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-black text-slate-900 text-sm">Daftar Media Galeri ({schoolGallery.length})</h3>
              {schoolGallery.length === 0 && (
                <p className="text-xs text-slate-500 font-bold">Belum ada media galeri.</p>
              )}
              {schoolGallery.map(g => (
                <div key={g.id} className="k-card">
                  <div className="k-card-body flex items-center gap-3">
                    <img
                      src={g.mediaUrl || 'https://placehold.co/80x80?text=Foto'}
                      alt={g.title}
                      className="w-12 h-12 rounded-2xl object-cover flex-shrink-0"
                      loading="lazy"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-slate-900 text-xs truncate">{g.title}</p>
                      <p className="text-[10px] text-slate-500 font-bold">{g.category} • {g.uploaderName || 'Guru'}</p>
                    </div>
                    <button onClick={() => startEditGal(g)} className="text-slate-400 hover:text-purple-600 flex-shrink-0" title="Koreksi judul/kategori">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => deleteGalleryMedia(g.id)} className="text-rose-400 hover:text-rose-600 flex-shrink-0" title="Hapus media">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Megaphone, Trash2 } from 'lucide-react';

// Broadcast Pengumuman & Kegiatan (Admin: semua/cabang tertentu; Kepsek: khusus cabangnya)
export default function BroadcastTab() {
  const { currentUser, currentBranch, currentBranchId, branches, broadcasts, addBroadcast, deleteBroadcast } = useApp();
  const isPrincipal = currentUser?.role === 'principal';

  const [category, setCategory] = useState('Pengumuman');
  const [target, setTarget] = useState(isPrincipal ? currentBranchId : 'all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = addBroadcast({
      title,
      message,
      category,
      targetBranchId: isPrincipal ? currentBranchId : target,
    });
    if (ok) { setTitle(''); setMessage(''); }
  };

  const targetLabel = (b) =>
    !b.targetBranchId || b.targetBranchId === 'all'
      ? '🌐 Semua Cabang'
      : `🏫 ${branches.find(x => x.id === b.targetBranchId)?.shortName || b.targetBranchId}`;

  return (
    <div className="space-y-4">
      <div className="k-card">
        <div className="k-card-body space-y-3">
          <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
            <Megaphone size={16} className="text-purple-600" /> Broadcast Pengumuman Baru
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <select value={category} onChange={e => setCategory(e.target.value)} className="k-input text-xs">
                <option value="Pengumuman">📢 Pengumuman</option>
                <option value="Kegiatan">🎉 Kegiatan</option>
              </select>
              {isPrincipal ? (
                <div className="k-input text-xs bg-slate-50 text-slate-700 font-bold flex items-center">
                  🏫 {currentBranch?.shortName || 'Cabang Aktif'}
                </div>
              ) : (
                <select value={target} onChange={e => setTarget(e.target.value)} className="k-input text-xs">
                  <option value="all">🌐 Semua Cabang</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>🏫 {b.shortName}</option>
                  ))}
                </select>
              )}
            </div>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Judul pengumuman (mis. Jadwal Kegiatan Puncak Tema)..."
              className="k-input text-xs"
              required
            />
            <textarea
              rows={4}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Isi pesan untuk guru & orang tua..."
              className="k-input text-xs resize-none"
              required
            />
            <button type="submit" className="btn-k btn-k-primary btn-k-sm w-full">
              📣 Kirim Broadcast {isPrincipal ? `ke ${currentBranch?.shortName || 'Cabang'}` : (target === 'all' ? 'ke Semua Cabang' : 'ke Cabang Terpilih')}
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-black text-slate-900 text-sm px-1">Riwayat Broadcast ({broadcasts.length})</h2>
        {broadcasts.length === 0 ? (
          <div className="k-card p-6 text-center text-xs font-bold text-slate-400">
            Belum ada pengumuman broadcast terkirim.
          </div>
        ) : (
          broadcasts.map(bc => (
            <div key={bc.id} className="k-card">
              <div className="k-card-body">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase ${bc.category === 'Kegiatan' ? 'bg-sky-100 text-sky-700' : 'bg-purple-100 text-purple-700'}`}>
                    {bc.category}
                  </span>
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    {targetLabel(bc)}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 flex-1 text-right">
                    {bc.createdAt ? new Date(bc.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                  </span>
                  <button
                    onClick={() => deleteBroadcast(bc.id)}
                    className="text-rose-400 hover:text-rose-600 flex-shrink-0"
                    title="Hapus broadcast"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <h3 className="font-black text-slate-900 text-sm">{bc.title}</h3>
                <p className="text-xs text-slate-600 font-semibold mt-1 leading-relaxed">{bc.message}</p>
                {bc.createdBy && (
                  <p className="text-[10px] text-slate-400 font-bold mt-1.5">Oleh: {bc.createdBy}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

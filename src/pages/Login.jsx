import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, BookOpen, GraduationCap, HeartHandshake, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login, isCloudMode } = useApp();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const ok = await login(username, password);
    setLoading(false);
    if (ok) {
      navigate('/');
    } else {
      setError('Username atau password tidak valid. Coba lagi.');
    }
  };

  const quickLogin = async (u, p) => {
    setUsername(u);
    setPassword(p);
    setError('');
    setLoading(true);
    const ok = await login(u, p);
    setLoading(false);
    if (ok) navigate('/');
  };

  const DEMO_ROLES = [
    {
      title: 'Kepala Sekolah',
      sub: 'Upload Prota, CP-ATP, KKTP, Indikator & Validasi',
      user: 'kepsek',
      pass: 'kepsek123',
      icon: BookOpen,
      bg: '#F3E8FF',
      border: '#D8B4FE',
      color: '#7B2FBE',
    },
    {
      title: 'Guru Kelas (TK-A)',
      sub: 'Susun RPM (Drag & Drop) & Input Asesmen',
      user: 'guru',
      pass: 'guru123',
      icon: GraduationCap,
      bg: '#E0F2FE',
      border: '#BAE6FD',
      color: '#0284C7',
    },
    {
      title: 'Orang Tua Siswa',
      sub: 'Pantau Perkembangan Anak, Galeri & e-Rapor',
      user: 'ortu',
      pass: 'ortu123',
      icon: HeartHandshake,
      bg: '#FCE7F3',
      border: '#FBCFE8',
      color: '#DB2777',
    },
    {
      title: 'Admin Sekolah',
      sub: 'Kelola Akun User, Siswa & Pengaturan Cabang',
      user: 'admin',
      pass: 'admin123',
      icon: ShieldCheck,
      bg: '#D1FAE5',
      border: '#A7F3D0',
      color: '#059669',
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{ background: 'linear-gradient(155deg, #EE43A6 0%, #9B2ECA 50%, #6414C7 100%)' }}
    >
      <div className="w-full max-w-lg">
        {/* Header area */}
        <div className="flex flex-col items-center pt-6 pb-6 px-4 text-center">
          <img
            src="/logo.png"
            alt="Logo Sekolah"
            onError={e => { e.currentTarget.style.display = 'none'; }}
            className="w-20 h-20 rounded-full object-cover mb-3 shadow-xl border-4 border-white/40"
          />
          <h1 className="text-3xl font-black text-white tracking-tight">
            MBOIS
          </h1>
          <p className="text-pink-100 text-sm font-bold mt-1">
            Manajemen Belajar &amp; Operasional Interaktif Sekolah (PAUD)
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-full px-3.5 py-1 text-[11px] font-extrabold text-white">
            <span>Kepsek (Acuan)</span>
            <ArrowRight size={12} />
            <span>Guru (RPM &amp; Asesmen)</span>
            <ArrowRight size={12} />
            <span>Ortu &amp; Laporan</span>
          </div>
        </div>

        {/* White card form */}
        <div className="bg-white rounded-[28px] shadow-2xl px-6 pt-7 pb-8">
          {!isCloudMode && (
            <>
              <p className="text-slate-600 text-xs font-bold mb-4 text-center">
                Klik salah satu peran di bawah untuk langsung uji coba interaktif (1-Klik Masuk), atau gunakan form login:
              </p>

              {/* 1-Click Demo Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
                {DEMO_ROLES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.user}
                      type="button"
                      disabled={loading}
                      onClick={() => quickLogin(item.user, item.pass)}
                      style={{ background: item.bg, borderColor: item.border }}
                      className="border-2 rounded-2xl p-3 text-left transition-all hover:scale-[1.02] active:scale-[0.99] cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Icon size={18} style={{ color: item.color }} />
                        <span
                          style={{ color: item.color }}
                          className="text-[10px] font-black uppercase tracking-wider bg-white/80 px-2 py-0.5 rounded-full"
                        >
                          {item.user}
                        </span>
                      </div>
                      <span className="block text-xs font-black text-slate-900 leading-tight">
                        {item.title}
                      </span>
                      <span className="block text-[10px] text-slate-600 font-semibold mt-0.5 leading-snug">
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative flex items-center justify-center my-4">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">
                  Atau Login Manual
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>
            </>
          )}

          {isCloudMode && (
            <p className="text-slate-600 text-xs font-bold mb-5 text-center">
              Masuk menggunakan akun Kepala Sekolah, Guru, Orang Tua, atau Admin Sekolah yang terdaftar.
            </p>
          )}

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="k-label">Username</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder={isCloudMode ? 'Masukkan username Anda' : 'kepsek / guru / ortu / admin'}
                className="k-input"
                required
              />
            </div>

            <div>
              <label className="k-label">Kata Sandi</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="k-input"
                required
              />
            </div>

            <button type="submit" className="btn-k btn-k-primary w-full mt-2" disabled={loading}>
              {loading ? 'Memproses…' : 'Masuk Aplikasi'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

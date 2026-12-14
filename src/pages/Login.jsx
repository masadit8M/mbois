import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useApp();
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
      setError('Username atau kata sandi tidak valid. Silakan coba lagi.');
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{ background: 'linear-gradient(155deg, #EE43A6 0%, #9B2ECA 50%, #6414C7 100%)' }}
    >
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center pt-6 pb-6 px-4 text-center">
          <img
            src="/logo.png"
            alt="Logo Sekolah"
            onError={e => { e.currentTarget.style.display = 'none'; }}
            className="w-20 h-20 rounded-full object-cover mb-3 shadow-xl border-4 border-white/40"
          />
          <h1 className="text-3xl font-black text-white tracking-tight">MBOIS</h1>
          <p className="text-pink-100 text-sm font-bold mt-1">
            Manajemen Belajar &amp; Operasional Interaktif Sekolah (KB-TK Arjuna)
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-full px-3.5 py-1 text-[11px] font-extrabold text-white">
            <span>Kepsek (Kurikulum)</span>
            <ArrowRight size={12} />
            <span>Guru (RPM &amp; Asesmen)</span>
            <ArrowRight size={12} />
            <span>Ortu &amp; e-Rapor</span>
          </div>
        </div>

        <div className="bg-white rounded-[28px] shadow-2xl px-6 pt-7 pb-8">
          <p className="text-slate-600 text-xs font-bold mb-5 text-center">
            Masuk menggunakan akun Kepala Sekolah, Guru, Orang Tua, atau Admin Sekolah yang terdaftar.
          </p>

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
                placeholder="Masukkan username Anda"
                className="k-input"
                autoComplete="username"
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
                autoComplete="current-password"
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

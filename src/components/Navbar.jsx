import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Image as ImageIcon, LogOut, RefreshCw } from 'lucide-react';
import AnnouncementBanner from './AnnouncementBanner';

export default function Navbar() {
  const navigate = useNavigate();
  const {
    currentUser, logout, selectedChild, childrenList, setSelectedChildId,
    branches, currentBranch, currentBranchId, setCurrentBranchId, quickSwitchRole,
    isCloudMode,
  } = useApp();

  if (!currentUser) return null;

  const roleLabel =
    currentUser.role === 'superadmin' ? 'Admin Sekolah' :
    currentUser.role === 'principal'  ? 'Kepala Sekolah' :
    currentUser.role === 'teacher'    ? 'Guru Kelas' : 'Orang Tua / Wali';

  const parentChildren = currentUser.role === 'parent'
    ? childrenList.filter(c => currentUser.childIds?.includes(c.id) || c.parentId === currentUser.userId)
    : [];

  const handleRoleSwitch = (e) => {
    const nextRole = e.target.value;
    if (!nextRole || nextRole === currentUser.role) return;
    if (quickSwitchRole(nextRole)) {
      if (nextRole === 'principal') navigate('/principal/dashboard');
      else if (nextRole === 'teacher') navigate('/teacher/dashboard');
      else if (nextRole === 'parent') navigate('/parent/dashboard');
      else navigate('/admin/dashboard');
    }
  };

  return (
    <div className="no-print" style={{ position: 'sticky', top: 0, zIndex: 40 }}>
      <AnnouncementBanner />

      <div style={{
        background: 'linear-gradient(135deg, #EE43A6 0%, #9B2ECA 60%, #6414C7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 18px',
        gap: '10px',
        flexWrap: 'wrap',
      }}>
        {/* Left: branding + role & cabang */}
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: '1.25rem', letterSpacing: '-.02em', lineHeight: 1.1 }}>
              MBOIS
            </span>
            <span style={{
              background: 'rgba(255,255,255,.18)',
              border: '1px solid rgba(255,255,255,.28)',
              color: '#fff',
              fontSize: '.65rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '100px',
            }}>
              {roleLabel}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '5px', flexWrap: 'wrap' }}>
            {currentUser.role === 'superadmin' && branches?.length > 1 ? (
              <select
                value={currentBranchId || ''}
                onChange={e => setCurrentBranchId(e.target.value)}
                style={{
                  background: 'rgba(255,255,255,.15)',
                  color: '#fff',
                  fontSize: '.7rem',
                  fontWeight: 700,
                  border: '1px solid rgba(255,255,255,.25)',
                  borderRadius: '8px',
                  padding: '2px 10px',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {branches.map(b => (
                  <option key={b.id} value={b.id} style={{ color: '#1E1B4B', background: '#fff' }}>
                    🏫 {b.shortName}
                  </option>
                ))}
              </select>
            ) : (
              <span style={{
                color: '#FDE7F3',
                fontSize: '.68rem',
                fontWeight: 700,
                background: 'rgba(255,255,255,.14)',
                borderRadius: '8px',
                padding: '2px 8px',
              }}>
                🏫 {currentBranch?.shortName || 'Islam Plus Arjuna'}
              </span>
            )}

            {currentUser.role === 'parent' && parentChildren.length > 1 && (
              <select
                value={selectedChild?.id || ''}
                onChange={e => setSelectedChildId(e.target.value)}
                style={{
                  background: '#fff',
                  color: '#7B2FBE',
                  fontSize: '.72rem',
                  fontWeight: 900,
                  border: 'none',
                  borderRadius: '8px',
                  padding: '3px 10px',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {parentChildren.map(c => (
                  <option key={c.id} value={c.id}>
                    👶 Ananda {c.nickname || c.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Right: Quick Role Switcher + Galeri + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {(!isCloudMode || currentUser.role === 'superadmin') && (
            <div
              title="Pindah peran cepat untuk uji coba workflow Kepsek ↔ Guru ↔ Orang Tua"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(255,255,255,.18)',
                border: '1px solid rgba(255,255,255,.3)',
                borderRadius: '12px',
                padding: '4px 8px',
              }}
            >
              <RefreshCw size={13} color="#fff" />
              <select
                value={currentUser.role}
                onChange={handleRoleSwitch}
                aria-label="Pindah Peran Uji Coba"
                style={{
                  background: 'transparent',
                  color: '#fff',
                  fontSize: '.72rem',
                  fontWeight: 800,
                  border: 'none',
                  outline: 'none',
                  cursor: 'pointer',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                <option value="principal" style={{ color: '#1E1B4B' }}>Peran: Kepsek</option>
                <option value="teacher" style={{ color: '#1E1B4B' }}>Peran: Guru</option>
                <option value="parent" style={{ color: '#1E1B4B' }}>Peran: Orang Tua</option>
                <option value="superadmin" style={{ color: '#1E1B4B' }}>Peran: Admin</option>
              </select>
            </div>
          )}

          <Link
            to="/gallery"
            title="Galeri Sekolah"
            style={{
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,.18)',
              border: '1px solid rgba(255,255,255,.25)',
              borderRadius: '12px',
              color: '#fff',
              textDecoration: 'none',
            }}
          >
            <ImageIcon size={17} />
          </Link>

          <button
            onClick={logout}
            title="Keluar Aplikasi"
            style={{
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,.18)',
              border: '1px solid rgba(255,255,255,.25)',
              borderRadius: '12px',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

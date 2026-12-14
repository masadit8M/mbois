import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Home, BookOpen, ClipboardCheck, Users, Image as ImageIcon, FileText, Layers, ShieldCheck
} from 'lucide-react';

export default function BottomNav() {
  const { currentUser, rpmPlans } = useApp();
  if (!currentUser) return null;

  const role = currentUser.role;
  const pendingRpmCount = rpmPlans.filter(r => r.status === 'submitted').length;

  const items =
    role === 'principal' ? [
      { to: '/principal/dashboard', icon: BookOpen,       label: 'Kurikulum', badge: pendingRpmCount },
      { to: '/students',            icon: Users,          label: 'Data Siswa' },
      { to: '/reports',             icon: FileText,       label: 'Laporan' },
      { to: '/gallery',             icon: ImageIcon,      label: 'Galeri' },
    ] :
    role === 'teacher' ? [
      { to: '/teacher/dashboard',   icon: Home,           label: 'Beranda' },
      { to: '/teacher/rpm',         icon: Layers,         label: 'RPM' },
      { to: '/teacher/assessment',  icon: ClipboardCheck, label: 'Asesmen' },
      { to: '/students',            icon: Users,          label: 'Data Siswa' },
      { to: '/reports',             icon: FileText,       label: 'Laporan' },
    ] :
    role === 'parent' ? [
      { to: '/parent/dashboard',    icon: Home,           label: 'Perkembangan' },
      { to: '/reports',             icon: FileText,       label: 'Laporan' },
      { to: '/students',            icon: Users,          label: 'Data Siswa' },
      { to: '/gallery',             icon: ImageIcon,      label: 'Galeri' },
    ] : [
      { to: '/admin/dashboard',     icon: ShieldCheck,    label: 'Admin' },
      { to: '/principal/dashboard', icon: BookOpen,       label: 'Kurikulum' },
      { to: '/students',            icon: Users,          label: 'Data Siswa' },
      { to: '/reports',             icon: FileText,       label: 'Laporan' },
      { to: '/gallery',             icon: ImageIcon,      label: 'Galeri' },
    ];

  return (
    <nav className="bottom-nav no-print">
      <div className="bottom-nav-inner">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={i}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <div className="nav-icon relative">
                <Icon size={21} />
                {item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import './App.css';

// Halaman Utama sesuai Workflow Ramping KB-TK Kurikulum Merdeka
import Login from './pages/Login';
import PrincipalDashboard from './pages/principal/PrincipalDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherRpm from './pages/teacher/TeacherRpm';
import TeacherAssessment from './pages/teacher/TeacherAssessment';
import ParentDashboard from './pages/parent/ParentDashboard';
import StudentsPage from './pages/shared/StudentsPage';
import GalleryPage from './pages/shared/GalleryPage';
import ReportsPage from './pages/shared/ReportsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import Messages from './pages/shared/Messages';
import ChatDetail from './pages/shared/ChatDetail';

function MainLayout() {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, currentUser } = useApp();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function RootRedirect() {
  const { isAuthenticated, currentUser } = useApp();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role === 'principal') {
    return <Navigate to="/principal/dashboard" replace />;
  }
  if (currentUser.role === 'teacher') {
    return <Navigate to="/teacher/dashboard" replace />;
  }
  if (currentUser.role === 'superadmin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/parent/dashboard" replace />;
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RootRedirect />} />

          <Route element={<MainLayout />}>
            {/* 1. KEPALA SEKOLAH: Upload & Kelola Prota, CP-ATP, KKTP, Indikator + Validasi RPM */}
            <Route
              path="/principal/dashboard"
              element={
                <ProtectedRoute allowedRoles={['principal', 'superadmin']}>
                  <PrincipalDashboard />
                </ProtectedRoute>
              }
            />

            {/* 2. GURU: Terima Data Kepsek -> Buat RPM (Drag & Centang) + Asesmen & Hasil Asesmen */}
            <Route
              path="/teacher/dashboard"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'superadmin']}>
                  <TeacherDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/rpm"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'principal', 'superadmin']}>
                  <TeacherRpm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/assessment"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'principal', 'superadmin']}>
                  <TeacherAssessment />
                </ProtectedRoute>
              }
            />

            {/* 3. YANG TETAP: Dashboard Orang Tua, Data Siswa, Galeri, Laporan (Auto-Pull) */}
            <Route
              path="/parent/dashboard"
              element={
                <ProtectedRoute allowedRoles={['parent', 'superadmin']}>
                  <ParentDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/reports" element={<ReportsPage />} />

            {/* Admin Sekolah (Kelola Akun & Cabang) */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['superadmin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Pesan & Redirect Kompatibilitas Rute Lama */}
            <Route path="/messages" element={<Messages />} />
            <Route path="/chat/:chatId" element={<ChatDetail />} />
            <Route path="/teacher/planning" element={<Navigate to="/teacher/rpm" replace />} />
            <Route path="/teacher/curriculum" element={<Navigate to="/teacher/rpm" replace />} />
            <Route path="/teacher/evaluations" element={<Navigate to="/reports" replace />} />
            <Route path="/parent/evaluations" element={<Navigate to="/reports" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;

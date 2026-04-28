
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OtpVerification from './pages/OtpVerification';
import DashboardLayout from './components/DashboardLayout';
import AdminDashboard from './pages/AdminDashboard';
import ProjectsView from './pages/ProjectsView';
import AnnouncementsView from './pages/AnnouncementsView';
import FilesView from './pages/FilesView';
import DiscussionsView from './pages/DiscussionsView';
import SettingsView from './pages/SettingsView';
import MilestonesView from './pages/MilestonesView';
import AnalyticsView from './pages/AnalyticsView';
import NotificationsView from './pages/NotificationsView';
import UserManagementView from './pages/UserManagementView';

// ─── Global loading gate ───────────────────────────────────────────────────────
// Shows a spinner while AuthContext is resolving (prevents white screen flash)
const AppRoutes: React.FC = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
        <div className="flex flex-col items-center gap-4">
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-14 h-14 animate-pulse">
            <defs>
              <linearGradient id="splashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>
            </defs>
            <path d="M50 5 L92 28 V72 L50 95 L8 72 V28 L50 5Z" fill="url(#splashGrad)" />
            <path d="M35 45 L50 30 L65 45 V75 H35 V45Z" fill="white" fillOpacity="0.3" />
            <path d="M50 30 V75 M35 55 H65" stroke="white" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <p className="text-slate-400 text-sm font-medium tracking-widest uppercase">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-otp" element={<OtpVerification />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<AdminDashboard />} />
        <Route path="projects" element={<ProjectsView />} />
        <Route path="milestones" element={<MilestonesView />} />
        <Route path="announcements" element={<AnnouncementsView />} />
        <Route path="files" element={<FilesView />} />
        <Route path="discussions" element={<DiscussionsView />} />
        <Route path="analytics" element={<AnalyticsView />} />
        <Route path="users" element={<UserManagementView />} />
        <Route path="notifications" element={<NotificationsView />} />
        <Route path="settings" element={<SettingsView />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { borderRadius: '12px', fontFamily: 'inherit', fontSize: '14px' },
              success: { iconTheme: { primary: '#1e3a8a', secondary: '#fff' } },
            }}
          />
          <AppRoutes />
        </Router>
      </AppProvider>
    </AuthProvider>
  );
};

export default App;

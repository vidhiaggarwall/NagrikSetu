import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { PublicLayout, DashboardLayout } from './components/layout';
import { LandingPage } from './pages/public/LandingPage';
import { CityMapPage } from './pages/public/CityMapPage';
import { TrackComplaintPage } from './pages/public/TrackComplaintPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { AboutPage } from './pages/public/AboutPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { CitizenDashboardPage } from './pages/citizen/CitizenDashboardPage';
import { ReportComplaintPage } from './pages/citizen/ReportComplaintPage';
import { MyComplaintsPage } from './pages/citizen/MyComplaintsPage';
import { ComplaintDetailPage } from './pages/citizen/ComplaintDetailPage';
import { NotificationsPage } from './pages/citizen/NotificationsPage';
import { ProfilePage } from './pages/citizen/ProfilePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage';
import { AdminDepartmentsPage } from './pages/admin/AdminDepartmentsPage';
import { AdminMapPage } from './pages/admin/AdminMapPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';

function RoleDashboardShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: 'citizen' | 'admin';
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  return (
    <DashboardLayout
      role={role}
      title={title}
      subtitle={subtitle}
      userName={user?.full_name}
      userEmail={user?.email}
      onLogout={logout}
    >
      {children}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
            <Route path="/map" element={<PublicLayout><CityMapPage /></PublicLayout>} />
            <Route path="/track" element={<PublicLayout><TrackComplaintPage /></PublicLayout>} />
            <Route path="/how-it-works" element={<PublicLayout><HowItWorksPage /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
            <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
            <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
            <Route path="/admin/login" element={<PublicLayout><AdminLoginPage /></PublicLayout>} />
            <Route path="/forgot-password" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />

            {/* Citizen Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                  <RoleDashboardShell role="citizen" title="Citizen Overview" subtitle="Your civic activity and updates">
                    <CitizenDashboardPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/report"
              element={
                <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                  <RoleDashboardShell role="citizen" title="Report an Issue" subtitle="Submit a civic complaint">
                    <ReportComplaintPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/complaints"
              element={
                <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                  <RoleDashboardShell role="citizen" title="My Complaints" subtitle="Track your submitted issues">
                    <MyComplaintsPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/complaints/:id"
              element={
                <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                  <RoleDashboardShell role="citizen" title="Complaint Details" subtitle="Live status timeline">
                    <ComplaintDetailPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                  <RoleDashboardShell role="citizen" title="Notifications" subtitle="Status alerts and updates">
                    <NotificationsPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                  <RoleDashboardShell role="citizen" title="Profile" subtitle="Manage your account and security">
                    <ProfilePage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <RoleDashboardShell role="admin" title="Admin Command Centre" subtitle="Smart-city operations overview">
                    <AdminDashboardPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <RoleDashboardShell role="admin" title="Complaint Management" subtitle="Assign departments and update statuses">
                    <AdminComplaintsPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/departments"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <RoleDashboardShell role="admin" title="Departments" subtitle="Municipal department operations">
                    <AdminDepartmentsPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/map"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <RoleDashboardShell role="admin" title="Operations Map" subtitle="Geospatial complaint distribution">
                    <AdminMapPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <RoleDashboardShell role="admin" title="Civic Analytics" subtitle="Trends, resolution rates, and workload">
                    <AdminAnalyticsPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <RoleDashboardShell role="admin" title="Citizens" subtitle="Registered citizen accounts">
                    <AdminUsersPage />
                  </RoleDashboardShell>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '@store/authStore';
import useUiStore   from '@store/uiStore';
import AppLayout    from '@components/layout/AppLayout';

// ── Lazy-loaded pages ──────────────────────────────────────
const LandingPage      = lazy(() => import('@pages/LandingPage'));
const LoginPage        = lazy(() => import('@pages/LoginPage'));
const UserDashboard    = lazy(() => import('@pages/UserDashboard'));
const ChatPage         = lazy(() => import('@pages/ChatPage'));
const ElectionsPage    = lazy(() => import('@pages/ElectionsPage'));
const ElectionDetail   = lazy(() => import('@pages/ElectionDetailPage'));
const VotingGuidePage  = lazy(() => import('@pages/VotingGuidePage'));
const PollingMapPage   = lazy(() => import('@pages/PollingMapPage'));
const ProfilePage      = lazy(() => import('@pages/ProfilePage'));
const NotFoundPage     = lazy(() => import('@pages/NotFoundPage'));

// Admin pages
const AdminLayout      = lazy(() => import('@pages/admin/AdminLayout'));
const AdminDashboard   = lazy(() => import('@pages/admin/AdminDashboard'));
const AdminUsers       = lazy(() => import('@pages/admin/AdminUsers'));
const AdminElections   = lazy(() => import('@pages/admin/AdminElections'));
const AdminAnalytics   = lazy(() => import('@pages/admin/AdminAnalytics'));

// ── Page Loading Fallback ──────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-parchment-100 dark:bg-midnight-500">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-gold-200 border-t-gold-500 animate-spin" />
        <p className="text-sm text-gray-500 dark:text-gray-400 font-body">Loading…</p>
      </div>
    </div>
  );
}

// ── Protected Route ────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) return <PageLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

// ── Admin Route ────────────────────────────────────────────
function AdminRoute({ children }) {
  const { isAuthenticated, isInitialized, user } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

// ── Guest Route — redirect if already authenticated ────────
function GuestRoute({ children }) {
  const { isAuthenticated, isInitialized } = useAuthStore();
  if (!isInitialized) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

// ── App ────────────────────────────────────────────────────
export default function App() {
  const { initializeAuth } = useAuthStore();
  const { initTheme }      = useUiStore();

  useEffect(() => {
    initTheme();
    initializeAuth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ── Public ─────────────────────────────────────── */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={
          <GuestRoute><LoginPage /></GuestRoute>
        } />

        {/* ── Public with layout ─────────────────────────── */}
        <Route element={<AppLayout />}>
          <Route path="/elections"     element={<ElectionsPage />} />
          <Route path="/elections/:id" element={<ElectionDetail />} />
          <Route path="/guide"         element={<VotingGuidePage />} />
        </Route>

        {/* ── Protected with layout ──────────────────────── */}
        <Route element={
          <ProtectedRoute><AppLayout showSidebar /></ProtectedRoute>
        }>
          <Route path="/dashboard"        element={<UserDashboard />} />
          <Route path="/chat"             element={<ChatPage />} />
          <Route path="/chat/:sessionId"  element={<ChatPage />} />
          <Route path="/map"              element={<PollingMapPage />} />
          <Route path="/profile"          element={<ProfilePage />} />
        </Route>

        {/* ── Admin ──────────────────────────────────────── */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard"  element={<AdminDashboard />} />
          <Route path="users"      element={<AdminUsers />} />
          <Route path="elections"  element={<AdminElections />} />
          <Route path="analytics"  element={<AdminAnalytics />} />
        </Route>

        {/* ── 404 ────────────────────────────────────────── */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

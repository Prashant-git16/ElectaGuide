import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

import { pageTransition } from '@utils/animations';
import { ErrorBoundary } from '@components/ui/ErrorBoundary';
import { LoadingScreen } from '@components/ui/LoadingScreen';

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
  const { initializeAuth, isInitialized } = useAuthStore();
  const { initTheme }      = useUiStore();
  const location = useLocation();

  useEffect(() => {
    initTheme();
    initializeAuth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isInitialized) return <LoadingScreen />;

  // Create an Animated Route wrapper
  const Animated = ({ children }) => (
    <motion.div variants={pageTransition} initial="initial" animate="animate" exit="exit" className="w-full h-full">
      {children}
    </motion.div>
  );

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* ── Public ─────────────────────────────────────── */}
            <Route path="/" element={<Animated><LandingPage /></Animated>} />
            <Route path="/login" element={
              <GuestRoute><Animated><LoginPage /></Animated></GuestRoute>
            } />

            {/* ── Public with layout ─────────────────────────── */}
            <Route element={<AppLayout />}>
              <Route path="/elections"     element={<Animated><ElectionsPage /></Animated>} />
              <Route path="/elections/:id" element={<Animated><ElectionDetail /></Animated>} />
              <Route path="/guide"         element={<Animated><VotingGuidePage /></Animated>} />
            </Route>

            {/* ── Protected with layout ──────────────────────── */}
            <Route element={
              <ProtectedRoute><AppLayout showSidebar /></ProtectedRoute>
            }>
              <Route path="/dashboard"        element={<Animated><UserDashboard /></Animated>} />
              <Route path="/chat"             element={<Animated><ChatPage /></Animated>} />
              <Route path="/chat/:sessionId"  element={<Animated><ChatPage /></Animated>} />
              <Route path="/map"              element={<Animated><PollingMapPage /></Animated>} />
              <Route path="/profile"          element={<Animated><ProfilePage /></Animated>} />
            </Route>

            {/* ── Admin ──────────────────────────────────────── */}
            <Route path="/admin" element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard"  element={<Animated><AdminDashboard /></Animated>} />
              <Route path="users"      element={<Animated><AdminUsers /></Animated>} />
              <Route path="elections"  element={<Animated><AdminElections /></Animated>} />
              <Route path="analytics"  element={<Animated><AdminAnalytics /></Animated>} />
            </Route>

            {/* ── 404 ────────────────────────────────────────── */}
            <Route path="*" element={<Animated><NotFoundPage /></Animated>} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </ErrorBoundary>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Vote, MessageSquare, Globe, Shield, ArrowLeft } from 'lucide-react';
import useAuthStore from '@store/authStore';
import toast        from 'react-hot-toast';

const SIGNIN_FEATURES = [
  { icon: MessageSquare, text: 'Unlimited AI civic education chats' },
  { icon: Globe,         text: 'Save elections across 50+ countries' },
  { icon: CheckCircle,   text: 'Personalized voting checklist progress' },
  { icon: Shield,        text: 'Private — we never sell your data' },
];

// Floating shape (decorative)
function FloatingShape({ className, delay = 0 }) {
  return (
    <motion.div
      className={`absolute rounded-full opacity-10 ${className}`}
      animate={{ y: [0, -20, 0], rotate: [0, 180, 360] }}
      transition={{ duration: 12, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export default function LoginPage() {
  const navigate               = useNavigate();
  const location               = useLocation();
  const { isAuthenticated, initializeAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state?.from?.pathname) || '/dashboard';

  // If already authenticated, redirect
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Handle Google Sign-In via redirect to backend
  const handleGoogleSignIn = () => {
    setIsLoading(true);
    const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    window.location.href = `${backendUrl}/auth/google`;
  };

  // On mount: try to parse token from URL hash (OAuth callback)
  useEffect(() => {
    const hash  = window.location.hash;
    const match = hash.match(/token=([^&]+)/);
    if (match) {
      setIsLoading(true);
      initializeAuth().then(() => {
        setIsLoading(false);
        toast.success('Welcome to ElectaGuide!');
        navigate(from, { replace: true });
      });
    }
  }, []); // eslint-disable-line

  return (
    <div className="min-h-screen flex bg-midnight-500 relative overflow-hidden">

      {/* ── Decorative background ── */}
      <div className="absolute inset-0 hero-gradient" aria-hidden />
      <div className="absolute inset-0 mesh-grid opacity-20" aria-hidden />

      <FloatingShape className="w-64 h-64 bg-gold-400    top-10 -left-20" delay={0} />
      <FloatingShape className="w-48 h-48 bg-navy-300    bottom-20 right-10" delay={3} />
      <FloatingShape className="w-32 h-32 bg-gold-300    top-1/2 left-1/3" delay={6} />
      <FloatingShape className="w-24 h-24 bg-white       bottom-40 left-20" delay={2} />

      {/* ── Back to Home ── */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-10 flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft size={16} /> Back to Home
      </Link>

      {/* ── Main card container ── */}
      <div className="relative z-10 m-auto w-full max-w-4xl px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-2xl">

          {/* ── Left Panel — Brand & Features ── */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-navy-500 to-navy-700 p-10 flex flex-col justify-between hidden lg:flex"
          >
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 rounded-xl bg-gold-500 flex items-center justify-center">
                <Vote size={22} className="text-midnight-500" />
              </div>
              <span className="font-display text-white text-xl font-bold">
                Electa<span className="text-gold-400">Guide</span>
              </span>
            </div>

            {/* Headline */}
            <div className="flex-1">
              <h1 className="font-display text-3xl text-white font-bold leading-tight mb-4">
                Democracy starts with{' '}
                <span className="text-gold-400">being informed.</span>
              </h1>
              <p className="text-gray-300 text-sm leading-relaxed mb-8">
                Sign in to unlock your full civic education toolkit — AI chat, personalized checklists, saved elections, and more.
              </p>

              {/* Features */}
              <ul className="space-y-4">
                {SIGNIN_FEATURES.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                      <Icon size={16} className="text-gold-300" />
                    </div>
                    <span className="text-gray-300 text-sm">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom disclaimer */}
            <div className="mt-10 pt-6 border-t border-white/10">
              <p className="text-xs text-gray-500 leading-relaxed">
                🗳️ <strong className="text-gray-400">Strictly non-partisan.</strong> ElectaGuide never endorses any candidate, party, or political position. Civic education only.
              </p>
            </div>
          </motion.div>

          {/* ── Right Panel — Sign In ── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white dark:bg-midnight-500 p-10 flex flex-col justify-center"
          >
            {/* Mobile logo */}
            <div className="flex items-center gap-2 mb-8 lg:hidden">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center">
                <Vote size={18} className="text-gold-400" />
              </div>
              <span className="font-display text-navy-500 dark:text-white font-bold text-lg">
                Electa<span className="text-gold-500">Guide</span>
              </span>
            </div>

            <div className="mb-8">
              <h2 className="font-display text-2xl font-bold text-navy-500 dark:text-white mb-2">
                Welcome back
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Continue with your Google account to access your civic dashboard.
              </p>
            </div>

            {/* Google Sign-In Button (official-style) */}
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="
                w-full flex items-center justify-center gap-3 px-6 py-3.5
                bg-white dark:bg-gray-800
                border-2 border-gray-200 dark:border-gray-700
                rounded-xl text-gray-700 dark:text-gray-200 font-medium
                hover:bg-gray-50 dark:hover:bg-gray-700
                hover:border-gray-300 dark:hover:border-gray-600
                hover:shadow-md
                active:scale-[0.98]
                transition-all duration-200
                disabled:opacity-60 disabled:cursor-not-allowed
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500
              "
            >
              {isLoading ? (
                <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-navy-500 animate-spin" />
              ) : (
                // Official Google "G" logo SVG
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
              )}
              <span>{isLoading ? 'Redirecting…' : 'Continue with Google'}</span>
            </button>

            {/* Divider */}
            <div className="relative my-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
              <span className="text-xs text-gray-400">OR</span>
              <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            </div>

            {/* Browse without signin */}
            <Link
              to="/elections"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 hover:border-gold-300 dark:hover:border-gold-700 hover:text-gold-600 dark:hover:text-gold-400 transition-all"
            >
              <Globe size={16} />
              Browse elections without signing in
            </Link>

            {/* Privacy note */}
            <p className="mt-6 text-xs text-center text-gray-400 dark:text-gray-500 leading-relaxed">
              By continuing, you agree to our{' '}
              <Link to="/" className="text-gold-500 hover:underline">Terms of Service</Link>
              {' '}and{' '}
              <Link to="/" className="text-gold-500 hover:underline">Privacy Policy</Link>.
              <br />
              We only request your name and email from Google.
            </p>

            {/* Non-partisan badge */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400 dark:text-gray-500">
              <Shield size={13} />
              Non-partisan · No data sold · Civic education only
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

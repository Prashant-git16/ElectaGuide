import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, Sun, Moon, Monitor, Bell, ChevronDown,
  User, LayoutDashboard, MessageSquare, Map, Settings,
  LogOut, Shield, BookOpen, Vote
} from 'lucide-react';
import useAuthStore from '@store/authStore';
import useUiStore   from '@store/uiStore';

const NAV_LINKS = [
  { to: '/elections', label: 'Elections' },
  { to: '/guide',     label: 'Voting Guide' },
  { to: '/chat',      label: 'AI Assistant', authRequired: true },
  { to: '/map',       label: 'Polling Map',  authRequired: true },
];

const THEME_ICONS = {
  light:  <Sun  size={16} />,
  dark:   <Moon size={16} />,
  system: <Monitor size={16} />,
};

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggleTheme, toggleSidebar, sidebarOpen } = useUiStore();
  const navigate = useNavigate();

  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
  };

  const visibleLinks = NAV_LINKS.filter(
    (l) => !l.authRequired || isAuthenticated
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-parchment-300 dark:border-midnight-200/20 bg-white/90 dark:bg-midnight-500/90 backdrop-blur-md">
      <div className="container-app h-16 flex items-center justify-between gap-4">

        {/* ── Left: Sidebar toggle (dashboard pages) + Logo ── */}
        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <button
              onClick={toggleSidebar}
              className="btn-icon hidden lg:flex text-gray-500 hover:text-navy-500 dark:hover:text-white"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>
          )}

          <Link to="/" className="flex items-center gap-2.5 group">
            {/* Logo icon */}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center shadow-navy">
              <Vote size={18} className="text-gold-400" />
            </div>
            <span className="font-display font-bold text-lg text-navy-500 dark:text-white group-hover:text-navy-700 dark:group-hover:text-gold-300 transition-colors">
              Electa<span className="text-gold-500">Guide</span>
            </span>
          </Link>
        </div>

        {/* ── Center: Desktop nav links ── */}
        <nav className="hidden md:flex items-center gap-1">
          {visibleLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ` +
                (isActive
                  ? 'text-navy-600 dark:text-gold-400'
                  : 'text-gray-600 dark:text-gray-300 hover:text-navy-600 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5')
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-4 right-4 h-0.5 bg-gold-500 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* ── Right: Theme + Bell + User ── */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="btn-icon text-gray-500 dark:text-gray-400 hover:text-navy-500 dark:hover:text-gold-400"
            aria-label={`Switch theme (current: ${theme})`}
            title={`Theme: ${theme}`}
          >
            {THEME_ICONS[theme]}
          </button>

          {isAuthenticated ? (
            <>
              {/* Notification bell */}
              <button className="btn-icon text-gray-500 dark:text-gray-400 hover:text-navy-500 dark:hover:text-white relative">
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-ember-500 rounded-full ring-2 ring-white dark:ring-midnight-500" />
              </button>

              {/* User avatar dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                >
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-gold-300" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-navy-400 to-navy-600 flex items-center justify-center text-white text-sm font-semibold">
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 card shadow-card-lg py-2 z-50"
                    >
                      {/* User info */}
                      <div className="px-4 py-2 border-b border-parchment-300 dark:border-midnight-200/20 mb-1">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                      </div>

                      {[
                        { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' },
                        { icon: MessageSquare,   label: 'AI Assistant', to: '/chat' },
                        { icon: User,            label: 'Profile',   to: '/profile' },
                        { icon: BookOpen,        label: 'Voting Guide', to: '/guide' },
                      ].map(({ icon: Icon, label, to }) => (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-navy-600 dark:hover:text-white transition-colors"
                        >
                          <Icon size={15} className="text-gray-400" />
                          {label}
                        </Link>
                      ))}

                      {user?.role === 'admin' && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-amber-700 dark:text-gold-400 hover:bg-gold-50 dark:hover:bg-gold-900/10 transition-colors"
                        >
                          <Shield size={15} />
                          Admin Panel
                        </Link>
                      )}

                      <div className="border-t border-parchment-300 dark:border-midnight-200/20 mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-ember-600 dark:text-ember-400 hover:bg-ember-50 dark:hover:bg-ember-900/10 transition-colors"
                        >
                          <LogOut size={15} />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <Link to="/login" className="btn-primary text-sm">
              Sign In
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="btn-icon md:hidden text-gray-500 dark:text-gray-400"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ── Mobile Nav Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden border-t border-parchment-300 dark:border-midnight-200/20 bg-white dark:bg-midnight-500"
          >
            <nav className="container-app py-4 flex flex-col gap-1">
              {visibleLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-xl text-sm font-medium transition-colors ` +
                    (isActive
                      ? 'bg-gold-50 dark:bg-gold-900/20 text-navy-600 dark:text-gold-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5')
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              {!isAuthenticated && (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary mt-3 w-full justify-center">
                  Sign In with Google
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

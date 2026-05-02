import { NavLink, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, MessageSquare, Globe, BookOpen, Map,
  User, Shield, BarChart2, Users, Vote, ChevronLeft, ChevronRight
} from 'lucide-react';
import useAuthStore from '@store/authStore';
import useUiStore   from '@store/uiStore';

const USER_LINKS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/chat',      icon: MessageSquare,   label: 'AI Assistant' },
  { to: '/elections', icon: Globe,           label: 'Elections' },
  { to: '/guide',     icon: BookOpen,        label: 'Voting Guide' },
  { to: '/map',       icon: Map,             label: 'Polling Map' },
  { to: '/profile',   icon: User,            label: 'Profile' },
];

const ADMIN_LINKS = [
  { to: '/admin/dashboard',  icon: BarChart2,  label: 'Dashboard' },
  { to: '/admin/users',      icon: Users,      label: 'Users' },
  { to: '/admin/elections',  icon: Vote,       label: 'Elections' },
  { to: '/admin/analytics',  icon: BarChart2,  label: 'Analytics' },
];

export default function Sidebar() {
  const { user }               = useAuthStore();
  const { sidebarOpen, toggleSidebar, closeSidebar } = useUiStore();
  const isAdmin = user?.role === 'admin';

  const sidebarVariants = {
    open:   { width: 240, transition: { duration: 0.25, ease: 'easeOut' } },
    closed: { width: 68,  transition: { duration: 0.25, ease: 'easeOut' } },
  };

  return (
    <>
      {/* ── Mobile Overlay ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSidebar}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <motion.aside
        variants={sidebarVariants}
        animate={sidebarOpen ? 'open' : 'closed'}
        className={`
          fixed top-16 left-0 bottom-0 z-40
          flex flex-col
          bg-white dark:bg-midnight-500/95
          border-r border-parchment-300 dark:border-midnight-200/20
          shadow-lg lg:shadow-none
          overflow-hidden
          transition-transform duration-250
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ width: sidebarOpen ? 240 : 68 }}
      >
        {/* ── Nav Links ── */}
        <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">

          {/* User section */}
          <nav>
            {sidebarOpen && (
              <p className="px-3 mb-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                Menu
              </p>
            )}
            {USER_LINKS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/dashboard'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''} ${!sidebarOpen ? 'justify-center px-0' : ''}`
                }
                title={!sidebarOpen ? label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            ))}
          </nav>

          {/* Admin section */}
          {isAdmin && (
            <div className="mt-4 pt-4 border-t border-parchment-300 dark:border-midnight-200/20">
              {sidebarOpen && (
                <p className="px-3 mb-2 text-xs font-semibold text-gold-600 dark:text-gold-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Shield size={11} /> Admin
                </p>
              )}
              {ADMIN_LINKS.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `nav-link text-amber-700 dark:text-gold-400 hover:bg-gold-50 dark:hover:bg-gold-900/10 ${isActive ? 'bg-gold-50 dark:bg-gold-900/20 font-semibold' : ''} ${!sidebarOpen ? 'justify-center px-0' : ''}`
                  }
                  title={!sidebarOpen ? label : undefined}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {/* ── User Mini Profile ── */}
        {sidebarOpen && user && (
          <div className="border-t border-parchment-300 dark:border-midnight-200/20 p-3">
            <Link to="/profile" className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-gold-200 dark:ring-gold-800 flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-navy-400 to-navy-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                  {user.name?.[0]?.toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{user.name}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 truncate capitalize">{user.role}</p>
              </div>
            </Link>
          </div>
        )}

        {/* ── Collapse Toggle (desktop) ── */}
        <button
          onClick={toggleSidebar}
          className="hidden lg:flex items-center justify-center w-full h-10 border-t border-parchment-300 dark:border-midnight-200/20 text-gray-400 hover:text-navy-500 dark:hover:text-gold-400 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen
            ? <ChevronLeft size={16} />
            : <ChevronRight size={16} />
          }
        </button>
      </motion.aside>
    </>
  );
}

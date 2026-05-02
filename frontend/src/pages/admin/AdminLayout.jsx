import React from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, Users, Vote, BarChart3, 
  Settings, FileText, ChevronRight, LogOut, ShieldAlert
} from 'lucide-react';
import useAuthStore from '@store/authStore';
import { Tooltip } from '@components/ui/Tooltip';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/elections', icon: Vote, label: 'Elections' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  // { to: '/admin/logs', icon: FileText, label: 'System Logs' },
  // { to: '/admin/settings', icon: Settings, label: 'Settings' }
];

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  // Generate breadcrumbs from path
  const pathParts = location.pathname.split('/').filter(p => p !== 'admin' && p !== '');
  const breadcrumb = pathParts.length > 0 ? pathParts[0] : 'dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-[calc(100vh-theme(spacing.16))] w-full bg-gray-50 dark:bg-midnight-500 overflow-hidden relative z-50 rounded-tl-3xl shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.1)]">
      
      {/* ── Admin Sidebar (Dark Navy Theme) ── */}
      <aside className="w-64 bg-navy-600 text-white flex flex-col hidden md:flex border-r border-navy-700">
        
        {/* Admin Badge */}
        <div className="p-6 border-b border-navy-700/50 bg-navy-700/30">
          <div className="flex items-center gap-3 mb-1">
            <ShieldAlert className="text-gold-500" size={24} />
            <h2 className="font-display font-bold text-lg tracking-wide">Admin Portal</h2>
          </div>
          <p className="text-xs text-navy-200 font-medium tracking-wider uppercase opacity-80">
            ElectaGuide Core
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-4 flex flex-col gap-2 overflow-y-auto">
          {ADMIN_LINKS.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm
                ${isActive 
                  ? 'bg-navy-500 text-gold-400 shadow-inner border border-navy-400/20' 
                  : 'text-navy-100 hover:bg-navy-500/50 hover:text-white'}
              `}
            >
              <link.icon size={18} className="flex-shrink-0" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-navy-700 flex flex-col gap-2">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-navy-500 flex items-center justify-center text-xs font-bold text-white border border-navy-400">
              {user?.name?.[0]}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-[10px] text-navy-200 uppercase tracking-wider">Super Admin</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-navy-200 hover:bg-ember-500/10 hover:text-ember-400 transition-colors w-full"
          >
            <LogOut size={16} /> Logout Admin
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <main className="flex-1 flex flex-col min-w-0 bg-parchment-50 dark:bg-midnight-500/20 relative">
        
        {/* Top Header / Quick Stats */}
        <header className="h-16 bg-white dark:bg-midnight-500 border-b border-gray-200 dark:border-midnight-200/20 flex items-center justify-between px-6 lg:px-8 z-10 sticky top-0 shadow-sm">
          
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-navy-500 dark:text-gray-300">Admin</span>
            <ChevronRight size={14} className="text-gray-400" />
            <span className="text-gold-600 font-medium capitalize">{breadcrumb}</span>
          </div>

          {/* Quick Stats (Mocked or passed via context in a real app) */}
          <div className="hidden md:flex items-center gap-6 text-xs">
            <div className="flex items-center gap-2 text-gray-500">
              <div className="w-2 h-2 rounded-full bg-sage-500 animate-pulse" />
              System Online
            </div>
            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />
            <Tooltip content="Active users today">
              <div className="flex items-center gap-1.5 text-navy-600 dark:text-gray-300 font-semibold cursor-help">
                <Users size={14} className="text-gold-500" /> +142 Today
              </div>
            </Tooltip>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-auto p-6 lg:p-8">
          <Outlet />
        </div>
      </main>

    </div>
  );
}
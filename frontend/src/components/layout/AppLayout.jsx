import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar  from './Navbar';
import Sidebar from './Sidebar';
import useUiStore   from '@store/uiStore';
import useAuthStore from '@store/authStore';

export default function AppLayout({ showSidebar = false }) {
  const { sidebarOpen } = useUiStore();
  const { isAuthenticated } = useAuthStore();
  const hasSidebar = showSidebar && isAuthenticated;

  return (
    <div className="min-h-screen bg-parchment-100 dark:bg-midnight-500 flex flex-col">
      <Navbar />

      <div className="flex flex-1 relative">
        {hasSidebar && <Sidebar />}

        {/* Main content — shifts right when sidebar is open */}
        <motion.main
          className="flex-1 min-w-0 transition-all duration-250"
          style={{
            marginLeft: hasSidebar
              ? (sidebarOpen ? '240px' : '68px')
              : '0px',
          }}
          animate={{
            marginLeft: hasSidebar
              ? (sidebarOpen ? 240 : 68)
              : 0,
          }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <div className="container-app py-6 lg:py-8">
            <Outlet />
          </div>
        </motion.main>
      </div>
    </div>
  );
}

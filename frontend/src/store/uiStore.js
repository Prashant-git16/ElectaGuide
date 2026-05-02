import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useUiStore = create(
  persist(
    (set, get) => ({
      // ── State ─────────────────────────────────────────────────────────
      theme:       'system', // 'light' | 'dark' | 'system'
      sidebarOpen: true,
      activeModal: null,     // modal id string | null
      modalData:   null,     // arbitrary data for the open modal

      // ── Theme ──────────────────────────────────────────────────────────

      /** Get the resolved theme ('light' or 'dark') */
      resolvedTheme: () => {
        const { theme } = get();
        if (theme !== 'system') return theme;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      },

      /** Apply theme class to <html> element */
      applyTheme: () => {
        const resolved = get().resolvedTheme();
        const root = document.documentElement;
        if (resolved === 'dark') {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      },

      /** Set theme and apply immediately */
      setTheme: (theme) => {
        set({ theme });
        setTimeout(() => get().applyTheme(), 0);
      },

      /** Cycle: light → dark → system → light */
      toggleTheme: () => {
        const current = get().theme;
        const next = current === 'light' ? 'dark' : current === 'dark' ? 'system' : 'light';
        get().setTheme(next);
      },

      /** Initialize theme from storage + system preference on app start */
      initTheme: () => {
        get().applyTheme();

        // React to system preference changes if in 'system' mode
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', () => {
          if (get().theme === 'system') get().applyTheme();
        });
      },

      // ── Sidebar ────────────────────────────────────────────────────────
      toggleSidebar:  () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      openSidebar:    () => set({ sidebarOpen: true }),
      closeSidebar:   () => set({ sidebarOpen: false }),

      // ── Modals ─────────────────────────────────────────────────────────
      openModal:  (id, data = null) => set({ activeModal: id, modalData: data }),
      closeModal: ()               => set({ activeModal: null, modalData: null }),
      isModalOpen: (id)            => get().activeModal === id,
    }),
    {
      name:    'electaguide-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ theme: state.theme, sidebarOpen: state.sidebarOpen }),
    }
  )
);

export default useUiStore;

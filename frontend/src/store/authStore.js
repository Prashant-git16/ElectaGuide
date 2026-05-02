import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '../services/api';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      // ── State ─────────────────────────────────────────────────────────
      user:            null,
      accessToken:     null,
      isAuthenticated: false,
      isLoading:       false,
      isInitialized:   false,

      // ── Actions ───────────────────────────────────────────────────────

      /** Called after Google OAuth redirect — token comes from URL hash */
      setTokenAndUser: (accessToken, user) => {
        set({ accessToken, user, isAuthenticated: true, isLoading: false });
        // Store token in sessionStorage for API interceptor (not persisted)
        sessionStorage.setItem('accessToken', accessToken);
      },

      /** Fetch current user using stored access token */
      fetchMe: async () => {
        try {
          set({ isLoading: true });
          const res  = await api.get('/auth/me');
          const user = res.data.data.user;
          set({ user, isAuthenticated: true, isLoading: false });
          return user;
        } catch {
          set({ user: null, isAuthenticated: false, isLoading: false });
          return null;
        }
      },

      /** Attempt silent refresh on app boot */
      initializeAuth: async () => {
        if (get().isInitialized) return;

        // Check URL hash for token from OAuth redirect
        const hash  = window.location.hash;
        const match = hash.match(/token=([^&]+)/);
        if (match) {
          const token = match[1];
          sessionStorage.setItem('accessToken', token);
          // Clean URL
          window.history.replaceState(null, '', window.location.pathname);
          set({ accessToken: token });
        }

        // Try to refresh silently
        try {
          set({ isLoading: true });
          const res      = await api.post('/auth/refresh');
          const newToken = res.data.accessToken;
          sessionStorage.setItem('accessToken', newToken);
          set({ accessToken: newToken });

          // Fetch user profile
          const me = await api.get('/auth/me');
          set({ user: me.data.data.user, isAuthenticated: true });
        } catch {
          set({ user: null, accessToken: null, isAuthenticated: false });
          sessionStorage.removeItem('accessToken');
        } finally {
          set({ isLoading: false, isInitialized: true });
        }
      },

      /** Refresh access token — called by API interceptor on 401 */
      refreshToken: async () => {
        try {
          const res      = await api.post('/auth/refresh');
          const newToken = res.data.accessToken;
          sessionStorage.setItem('accessToken', newToken);
          set({ accessToken: newToken });
          return newToken;
        } catch {
          get().logout();
          throw new Error('Session expired. Please log in again.');
        }
      },

      /** Update user data in store (e.g. after profile edit) */
      updateUser: (updates) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        }));
      },

      /** Clear all auth state and call logout endpoint */
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch {
          // Ignore — always clear client state
        }
        sessionStorage.removeItem('accessToken');
        set({ user: null, accessToken: null, isAuthenticated: false, isInitialized: true });
        toast.success('Signed out successfully.');
        window.location.href = '/';
      },

      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name:    'electaguide-auth',
      storage: createJSONStorage(() => localStorage),
      // Only persist non-sensitive user profile (NOT the token)
      partialize: (state) => ({
        user:            state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;

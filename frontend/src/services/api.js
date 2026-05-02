import axios from 'axios';

// ─────────────────────────────────────────────────────────────────────────────
// Axios Instance
// ─────────────────────────────────────────────────────────────────────────────

const api = axios.create({
  baseURL:         import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  withCredentials: true, // Send httpOnly refresh cookie
  headers:         { 'Content-Type': 'application/json' },
  timeout:         20_000,
});

// ─────────────────────────────────────────────────────────────────────────────
// Request Interceptor — attach access token
// ─────────────────────────────────────────────────────────────────────────────

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─────────────────────────────────────────────────────────────────────────────
// Response Interceptor — 401 → refresh → retry
// ─────────────────────────────────────────────────────────────────────────────

let isRefreshing   = false;
let failedQueue    = []; // queued requests waiting for new token

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else       prom.resolve(token);
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only retry 401s once, and not the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res      = await api.post('/auth/refresh');
        const newToken = res.data.accessToken;
        sessionStorage.setItem('accessToken', newToken);
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        // Force logout
        sessionStorage.removeItem('accessToken');
        // Import lazily to avoid circular deps
        import('../store/authStore').then(({ default: useAuthStore }) => {
          useAuthStore.getState().logout();
        });
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Error Normalizer
// ─────────────────────────────────────────────────────────────────────────────

function normalizeError(error) {
  if (error.response) {
    const { data, status } = error.response;
    const normalized = new Error(data?.error || data?.message || 'An error occurred');
    normalized.statusCode = status;
    normalized.errors     = data?.details || [];
    normalized.isApiError = true;
    return normalized;
  }
  if (error.request) {
    const networkError = new Error('Network error. Please check your connection.');
    networkError.statusCode = 0;
    networkError.isNetworkError = true;
    return networkError;
  }
  return error;
}

export default api;

// ─────────────────────────────────────────────────────────────────────────────
// Service Modules
// ─────────────────────────────────────────────────────────────────────────────

export const authService = {
  getMe:              ()       => api.get('/auth/me'),
  updatePreferences:  (data)   => api.patch('/auth/preferences', data),
  logout:             ()       => api.post('/auth/logout'),
};

export const chatService = {
  createSession:  (data)            => api.post('/chat', data),
  getSessions:    ()                => api.get('/chat'),
  getSession:     (id)              => api.get(`/chat/${id}`),
  deleteSession:  (id)              => api.delete(`/chat/${id}`),
  clearHistory:   ()                => api.delete('/chat'),
  sendMessage:    (id, data)        => api.post(`/chat/${id}/messages`, data),
};

export const electionService = {
  getElections:   (params)          => api.get('/elections', { params }),
  getFeatured:    ()                => api.get('/elections/featured'),
  getCountries:   ()                => api.get('/elections/countries'),
  search:         (q, params)       => api.get('/elections/search', { params: { q, ...params } }),
  getSaved:       ()                => api.get('/elections/saved'),
  getById:        (id)              => api.get(`/elections/${id}`),
  getTimeline:    (id)              => api.get(`/elections/${id}/timeline`),
  save:           (id)              => api.post(`/elections/${id}/save`),
  unsave:         (id)              => api.delete(`/elections/${id}/save`),
};

export const userService = {
  getProfile:       ()              => api.get('/user/profile'),
  updateProfile:    (data)          => api.patch('/user/profile', data),
  getDashboard:     ()              => api.get('/user/dashboard'),
  getChecklist:     ()              => api.get('/user/checklist'),
  updateChecklist:  (data)          => api.patch('/user/checklist', data),
  getHistory:       ()              => api.get('/user/history'),
  addHistory:       (query)         => api.post('/user/history', { query }),
  deleteAccount:    ()              => api.delete('/user/account'),
};

export const adminService = {
  getDashboard:     ()              => api.get('/admin/dashboard'),
  getAnalytics:     ()              => api.get('/admin/analytics'),
  getLogs:          (params)        => api.get('/admin/logs', { params }),
  getUsers:         (params)        => api.get('/admin/users', { params }),
  getUser:          (id)            => api.get(`/admin/users/${id}`),
  toggleStatus:     (id)            => api.patch(`/admin/users/${id}/status`),
  promoteUser:      (id)            => api.patch(`/admin/users/${id}/promote`),
  getElections:     (params)        => api.get('/admin/elections', { params }),
  createElection:   (data)          => api.post('/admin/elections', data),
  updateElection:   (id, data)      => api.patch(`/admin/elections/${id}`, data),
  deleteElection:   (id)            => api.delete(`/admin/elections/${id}`),
};

import axios from 'axios';

export const TOKEN_KEY = 'driveease_token';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authorization = error.config?.headers?.Authorization || error.config?.headers?.authorization || '';
      const failedToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
      window.dispatchEvent(new CustomEvent('driveease:unauthorized', { detail: { token: failedToken } }));
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  profile: () => api.get('/auth/profile')
};

export const carsApi = {
  list: (includeUnavailable = false, config = {}) => api.get('/cars', { ...config, params: includeUnavailable ? { available: false } : undefined }),
  get: (id, config = {}) => api.get(`/cars/${id}`, config),
  create: (payload) => api.post('/cars', payload),
  update: (id, payload) => api.put(`/cars/${id}`, payload),
  remove: (id) => api.delete(`/cars/${id}`)
};

export const bookingsApi = {
  create: (payload) => api.post('/bookings', payload),
  mine: () => api.get('/bookings/my-bookings'),
  all: () => api.get('/bookings'),
  get: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status })
};

export const adminApi = { dashboard: () => api.get('/admin/dashboard') };
export default api;

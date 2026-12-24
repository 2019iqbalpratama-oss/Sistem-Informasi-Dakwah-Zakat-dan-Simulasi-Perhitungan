import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'sakinah_zakat_token';
export const USER_STORAGE_KEY = 'sakinah_zakat_user';
export const UNAUTHORIZED_EVENT = 'sakinah:unauthorized';

const rawBaseUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api/v1';

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: sisipkan Bearer JWT dari localStorage jika tersedia
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: tangani status 401 secara konsisten
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const skipAuthEvent = error?.config?.skipAuthEvent;
    if (status === 401 && !skipAuthEvent && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  }
);

export function isNetworkOrUnavailableError(error) {
  return !error?.response && (error?.code === 'ERR_NETWORK' || error?.code === 'ECONNABORTED' || Boolean(error?.request));
}

export function extractErrorMessage(error, fallback = 'Terjadi kesalahan saat memproses permintaan.') {
  return error?.response?.data?.message || error?.message || fallback;
}

// Endpoint API sesuai docs_fase_implementasi/api-contract.json
export const authApi = {
  register: (payload) => api.post('/auth/register', payload, { skipAuthEvent: true }),
  login: (payload) => api.post('/auth/login', payload, { skipAuthEvent: true }),
  logout: () => api.post('/auth/logout', {}, { skipAuthEvent: true }),
};

export const profileApi = {
  getProfile: () => api.get('/profile'),
  updateProfile: (payload) => api.put('/profile', payload),
  updatePassword: (payload) => api.put('/profile/password', payload),
};

export const systemApi = {
  getHealth: () => api.get('/health', { skipAuthEvent: true }),
};

export const edukasiApi = {
  getAll: (params = {}) => {
    const cleanKategori =
      typeof params.kategori === 'string' && params.kategori.trim().length > 0
        ? params.kategori.trim()
        : undefined;
    return api.get('/edukasi', {
      params: cleanKategori ? { kategori: cleanKategori } : undefined,
      skipAuthEvent: true,
    });
  },
  getMustahik: () => api.get('/edukasi/mustahik', { skipAuthEvent: true }),
  getBySlug: (slug) =>
    api.get(`/edukasi/${encodeURIComponent(String(slug || '').trim())}`, { skipAuthEvent: true }),
};

export const panduanService = {
  getAll: (params = {}) =>
    api.get('/panduan', {
      params,
      skipAuthEvent: true,
    }),
  getNiat: () => api.get('/panduan/niat', { skipAuthEvent: true }),
  getDoa: () => api.get('/panduan/doa', { skipAuthEvent: true }),
};

export const kalkulatorApi = {
  getNisab: () => api.get('/kalkulator/nisab', { skipAuthEvent: true }),
  hitung: (payload) => api.post('/kalkulator/hitung', payload, { skipAuthEvent: true }),
};

export const faqService = {
  getAll: (params = {}) =>
    api.get('/faq', {
      params,
      skipAuthEvent: true,
    }),
  search: (queryText, kategori) =>
    api.get('/faq/search', {
      params: {
        q: queryText,
        ...(kategori ? { kategori } : {}),
      },
      skipAuthEvent: true,
    }),
  getKategori: () => api.get('/faq/kategori', { skipAuthEvent: true }),
  getRujukan: () => api.get('/faq/rujukan', { skipAuthEvent: true }),
};

export default api;

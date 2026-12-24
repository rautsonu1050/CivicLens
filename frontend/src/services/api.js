import axios from 'axios';
import { APP_CONFIG } from '../constants/config.js';

export const api = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(APP_CONFIG.storageKeys.authToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const url = originalRequest?.url || '';
    const isAuthAction =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh-token');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthAction) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${APP_CONFIG.apiBaseUrl}/auth/refresh-token`,
              {},
              { withCredentials: true }
            )
            .finally(() => {
              refreshPromise = null;
            });
        }

        const res = await refreshPromise;
        const newToken = res?.data?.data?.token;
        if (newToken) {
          localStorage.setItem(APP_CONFIG.storageKeys.authToken, newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch {
        localStorage.removeItem(APP_CONFIG.storageKeys.authToken);
        localStorage.removeItem(APP_CONFIG.storageKeys.user);
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
          window.location.assign('/login');
        }
      }
    }

    const message =
      error?.response?.data?.message ||
      error?.response?.data?.detail ||
      error?.message ||
      'Something went wrong. Please try again.';

    return Promise.reject({
      status: status ?? 0,
      message,
      raw: error,
    });
  }
);

export default api;
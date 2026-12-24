import api from './api.js';
import { APP_CONFIG } from '../constants/config.js';
import { ROLES } from '../constants/roles.js';

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

export const authService = {
  async login({ email, password }) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      const role = email.toLowerCase().includes('authority')
        ? ROLES.AUTHORITY
        : ROLES.CITIZEN;
      const user = {
        id: role === ROLES.AUTHORITY ? 'off-101' : 'cit-204',
        name: role === ROLES.AUTHORITY ? 'Officer Priya Nair' : 'Aarav Mehta',
        email,
        role,
      };
      const token = `demo-token-${Date.now()}`;
      localStorage.setItem(APP_CONFIG.storageKeys.authToken, token);
      localStorage.setItem(APP_CONFIG.storageKeys.user, JSON.stringify(user));
      return { user, token };
    }

    const { data } = await api.post('/auth/login', { email, password }, { withCredentials: true });
    const { user, token } = data.data;
    localStorage.setItem(APP_CONFIG.storageKeys.authToken, token);
    localStorage.setItem(APP_CONFIG.storageKeys.user, JSON.stringify(user));
    return { user, token };
  },

  async register({ fullName, email, password }) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      const user = { id: `cit-${Date.now()}`, name: fullName, email, role: ROLES.CITIZEN };
      const token = `demo-token-${Date.now()}`;
      localStorage.setItem(APP_CONFIG.storageKeys.authToken, token);
      localStorage.setItem(APP_CONFIG.storageKeys.user, JSON.stringify(user));
      return { user, token };
    }

    const { data } = await api.post(
      '/auth/register',
      { name: fullName, email, password },
      { withCredentials: true }
    );
    const { user, token } = data.data;
    localStorage.setItem(APP_CONFIG.storageKeys.authToken, token);
    localStorage.setItem(APP_CONFIG.storageKeys.user, JSON.stringify(user));
    return { user, token };
  },

  async logout() {
    localStorage.removeItem(APP_CONFIG.storageKeys.authToken);
    localStorage.removeItem(APP_CONFIG.storageKeys.user);
    if (!APP_CONFIG.useMockApi) {
      await api.post('/auth/logout', {}, { withCredentials: true }).catch(() => {});
    }
  },

  getStoredUser() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKeys.user);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async forgotPassword(email) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return { message: 'If that email exists, a reset link has been sent.' };
    }
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword({ token, password }) {
    if (APP_CONFIG.useMockApi) {
      await delay();
      return { message: 'Password updated successfully.' };
    }
    const { data } = await api.post('/auth/reset-password', { token, password });
    return data;
  },
};

export default authService;
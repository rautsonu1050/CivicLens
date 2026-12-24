import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';
import { APP_CONFIG } from '../constants/config.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = authService.getStoredUser();
    const token = localStorage.getItem(APP_CONFIG.storageKeys.authToken);
    if (!APP_CONFIG.useMockApi && !token) return null;
    return stored;
  });
  const [isCheckingAuth, setIsCheckingAuth] = useState(
    () => !APP_CONFIG.useMockApi && Boolean(localStorage.getItem(APP_CONFIG.storageKeys.authToken))
  );

  useEffect(() => {
    if (APP_CONFIG.useMockApi) {
      setIsCheckingAuth(false);
      return;
    }

    const token = localStorage.getItem(APP_CONFIG.storageKeys.authToken);
    if (!token) {
      setIsCheckingAuth(false);
      return;
    }

    let active = true;

    async function verifySession() {
      try {
        let res = await fetch(`${APP_CONFIG.apiBaseUrl}/auth/me`, {
          credentials: 'include',
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          const refreshRes = await fetch(`${APP_CONFIG.apiBaseUrl}/auth/refresh-token`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          });

          if (refreshRes.ok) {
            const refreshJson = await refreshRes.json();
            const newToken = refreshJson?.data?.token;
            const refreshedUser = refreshJson?.data?.user;
            if (newToken) {
              localStorage.setItem(APP_CONFIG.storageKeys.authToken, newToken);
            }
            if (active && refreshedUser) {
              localStorage.setItem(APP_CONFIG.storageKeys.user, JSON.stringify(refreshedUser));
              setUser(refreshedUser);
            }
            return;
          }
        }

        if (res.ok) {
          const json = await res.json();
          const serverUser = json?.data?.user;
          if (active && serverUser) {
            localStorage.setItem(APP_CONFIG.storageKeys.user, JSON.stringify(serverUser));
            setUser(serverUser);
          }
        } else {
          localStorage.removeItem(APP_CONFIG.storageKeys.authToken);
          localStorage.removeItem(APP_CONFIG.storageKeys.user);
          if (active) setUser(null);
        }
      } catch {
        // Keep stored user if backend is temporarily unreachable
      } finally {
        if (active) setIsCheckingAuth(false);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    setUser(data.user);
    return data.user;
  };

  const updateUser = (updated) => {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...(updated || {}) };
      localStorage.setItem(APP_CONFIG.storageKeys.user, JSON.stringify(merged));
      return merged;
    });
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isCheckingAuth,
        login,
        register,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}

export default AuthContext;
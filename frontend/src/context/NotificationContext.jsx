import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AuthContext from './AuthContext.jsx';
import { notificationService } from '../services/notificationService.js';
import { APP_CONFIG } from '../constants/config.js';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const auth = useContext(AuthContext);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(async () => {
    if (!auth?.user) {
      setUnreadCount(0);
      return;
    }
    if (APP_CONFIG.useMockApi) {
      const mockRows = await notificationService.list();
      setUnreadCount(mockRows.filter((n) => !(n.isRead ?? n.read)).length);
      return;
    }
    try {
      const rows = await notificationService.list();
      const count = Array.isArray(rows)
        ? rows.filter((n) => !(n.isRead ?? n.read)).length
        : 0;
      setUnreadCount(count);
    } catch {
      setUnreadCount(0);
    }
  }, [auth?.user]);

  useEffect(() => {
    refreshUnread();
  }, [refreshUnread]);

  return (
    <NotificationContext.Provider
      value={{
        unreadCount,
        setUnreadCount,
        refreshUnread,
        clearUnread: () => setUnreadCount(0),
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
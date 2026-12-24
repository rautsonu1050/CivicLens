import React, { useState, useContext } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Sidebar } from './Sidebar.jsx';
import { Topbar } from './Topbar.jsx';
import { Breadcrumbs } from './Breadcrumbs.jsx';
import { ROLES } from '../../constants/roles.js';
import AuthContext from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationContext.jsx';

export function DashboardLayout({ role = ROLES.CITIZEN, user, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const auth = useContext(AuthContext);
  const notifications = useNotifications();

  const resolvedUser =
    user ||
    auth?.user ||
    (role === ROLES.AUTHORITY
      ? { name: 'Authority Officer' }
      : { name: 'Citizen User' });

  const unreadCount = notifications?.unreadCount ?? 0;

  const handleLogout = async () => {
    navigate('/', { replace: true });
    if (auth?.logout) {
      await auth.logout();
    }
    notifications?.clearUnread?.();
    toast.success('Signed out successfully.');
  };

  return (
    <div className="min-h-screen flex bg-[#F4F6FB] text-[#0F172A]">
      <Sidebar
        role={role}
        unreadCount={unreadCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          role={role}
          user={resolvedUser}
          unreadCount={unreadCount}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Breadcrumbs />
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
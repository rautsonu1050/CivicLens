import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_DEFAULT_ROUTES } from '../../constants/roles.js';

export function UnauthorizedPage() {
  const { user, isAuthenticated } = useAuth();
  const dashboardPath = isAuthenticated ? ROLE_DEFAULT_ROUTES[user?.role] || '/' : '/';

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 py-16">
      <div className="w-14 h-14 rounded-2xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mb-5">
        <ShieldAlert className="w-7 h-7" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-wider text-[#DC2626]">Error 403</p>
      <h1 className="font-[Manrope] text-3xl font-extrabold text-[#0F172A] mt-2">
        Access restricted
      </h1>
      <p className="text-sm text-[#64748B] mt-2 max-w-md leading-relaxed">
        You don&apos;t have permission to view this portal with your current account role.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <Link to={dashboardPath}>
          <Button variant="primary" leftIcon={isAuthenticated ? LayoutDashboard : ArrowLeft}>
            {isAuthenticated ? 'Go to My Portal' : 'Go Home'}
          </Button>
        </Link>
        <Link to="/login">
          <Button variant="outline">Switch Account</Button>
        </Link>
      </div>
    </div>
  );
}

export default UnauthorizedPage;
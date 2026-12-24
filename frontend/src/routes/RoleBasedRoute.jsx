import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_DEFAULT_ROUTES } from '../constants/roles.js';

export function RoleBasedRoute({ allowedRoles = [], children }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const fallback = ROLE_DEFAULT_ROUTES[user?.role] || '/';
    return <Navigate to={fallback} replace />;
  }

  return children || <Outlet />;
}

export default RoleBasedRoute;
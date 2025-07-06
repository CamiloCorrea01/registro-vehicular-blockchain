import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, hasRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    console.warn(`Access denied. User role: ${useAuth().user?.role}, Required roles: ${allowedRoles}`);
    return <Navigate to="/dashboard/user" replace />; 
  }
  return <Outlet />;
};

export default ProtectedRoute;
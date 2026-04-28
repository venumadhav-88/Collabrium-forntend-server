
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { Role } from '../types';

interface JwtPayload {
  sub: string;
  role: string;
  exp: number;
}

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

const isTokenValid = (): boolean => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

const getTokenRole = (): Role | null => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.role as Role;
  } catch {
    return null;
  }
};

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const location = useLocation();

  if (!isTokenValid()) {
    // Clear stale tokens
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('auth_user');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles) {
    const role = getTokenRole();
    if (!role || !allowedRoles.includes(role)) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;

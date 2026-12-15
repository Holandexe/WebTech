import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const AUTH_STORAGE_KEY = 'verstappen_tour_auth_user';
export const USERS_STORAGE_KEY = 'verstappen_tour_registered_users';

export const getAuthenticatedUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.email === 'string' && parsed.email.trim()) {
      return parsed;
    }
    return null;
  } catch (err) {
    return null;
  }
};

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const user = getAuthenticatedUser();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute;

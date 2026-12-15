import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const AUTH_STORAGE_KEY = 'verstappen_tour_auth_user';
export const USERS_STORAGE_KEY = 'verstappen_tour_registered_users';
export const ORDERS_STORAGE_KEY = 'verstappen_tour_orders_history';

export const COUNTRY_DIAL_CODES = [
  { code: '+380', country: 'Ukraine', flag: '🇺🇦', placeholder: '67 123 45 67' },
  { code: '+48', country: 'Poland', flag: '🇵🇱', placeholder: '512 345 678' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱', placeholder: '6 12345678' },
  { code: '+49', country: 'Germany', flag: '🇩🇪', placeholder: '151 23456789' },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧', placeholder: '7911 123456' },
  { code: '+39', country: 'Italy', flag: '🇮🇹', placeholder: '312 345 6789' },
  { code: '+34', country: 'Spain', flag: '🇪🇸', placeholder: '612 34 56 78' },
  { code: '+33', country: 'France', flag: '🇫🇷', placeholder: '6 12 34 56 78' },
  { code: '+43', country: 'Austria', flag: '🇦🇹', placeholder: '664 1234567' },
  { code: '+420', country: 'Czech Republic', flag: '🇨🇿', placeholder: '601 123 456' },
  { code: '+1', country: 'USA / Canada', flag: '🇺🇸', placeholder: '555 234 5678' }
];

export const getAuthenticatedUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string' && parsed.trim()) {
      return {
        email: parsed.trim(),
        name: '',
        phoneCode: '+380',
        phoneNumber: '',
        city: '',
        favoriteDriver: ''
      };
    }
    if (parsed && typeof parsed.email === 'string' && parsed.email.trim()) {
      return {
        email: parsed.email.trim(),
        name: parsed.name || '',
        phoneCode: parsed.phoneCode || '+380',
        phoneNumber: parsed.phoneNumber || '',
        city: parsed.city || '',
        favoriteDriver: parsed.favoriteDriver || ''
      };
    }
    return null;
  } catch (err) {
    return null;
  }
};

export const saveAuthenticatedUser = (updatedUser) => {
  const normalized = {
    email: (updatedUser.email || '').trim().toLowerCase(),
    name: (updatedUser.name || '').trim(),
    phoneCode: updatedUser.phoneCode || '+380',
    phoneNumber: (updatedUser.phoneNumber || '').trim(),
    city: (updatedUser.city || '').trim(),
    favoriteDriver: updatedUser.favoriteDriver || ''
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalized));

  try {
    const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
    const users = rawUsers ? JSON.parse(rawUsers) : [];
    if (Array.isArray(users)) {
      const idx = users.findIndex(
        (u) => u.email && u.email.toLowerCase() === normalized.email
      );
      if (idx !== -1) {
        users[idx] = {
          ...users[idx],
          name: normalized.name,
          phoneCode: normalized.phoneCode,
          phoneNumber: normalized.phoneNumber,
          city: normalized.city,
          favoriteDriver: normalized.favoriteDriver
        };
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
      }
    }
  } catch (err) {
    // ignore secondary sync errors
  }

  return normalized;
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

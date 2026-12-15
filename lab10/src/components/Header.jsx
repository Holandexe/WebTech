import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { AUTH_STORAGE_KEY, getAuthenticatedUser } from './ProtectedRoute';

const Header = () => {
  const navigate = useNavigate();
  const user = getAuthenticatedUser();

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    navigate('/');
  };

  return (
    <header className="header">
      <Link to="/" className="logo">Verstappen Tour</Link>
      <nav className="nav-menu">
        <ul>
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
              🏠 Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/catalog" className={({ isActive }) => isActive ? 'active' : ''}>
              🏁 Catalog
            </NavLink>
          </li>
          {user ? (
            <li className="auth-header-controls">
              <NavLink
                to="/profile"
                className={({ isActive }) => isActive ? 'auth-user-pill active-pill' : 'auth-user-pill'}
              >
                👤 {user.name || user.email}
              </NavLink>
              <button type="button" className="logout-btn" onClick={handleLogout}>
                Sign Out
              </button>
            </li>
          ) : (
            <li>
              <NavLink to="/login" className={({ isActive }) => isActive ? 'active' : ''}>
                👤 Sign In
              </NavLink>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
};

export default Header;

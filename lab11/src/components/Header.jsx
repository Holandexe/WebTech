import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AUTH_STORAGE_KEY, getAuthenticatedUser } from './ProtectedRoute';

const Header = () => {
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.items);
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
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
            <NavLink to="/" className={({ isActive }) => isActive ? 'active cart-nav-link' : 'cart-nav-link'}>
              🏠 Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/catalog" className={({ isActive }) => isActive ? 'active cart-nav-link' : 'cart-nav-link'}>
              🏁 Catalog
            </NavLink>
          </li>
          <li>
            <NavLink to="/cart" className={({ isActive }) => isActive ? 'active cart-nav-link' : 'cart-nav-link'}>
              🛒 Cart
              {totalCount > 0 && <span className="cart-badge">{totalCount}</span>}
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
              <NavLink to="/login" className={({ isActive }) => isActive ? 'active cart-nav-link' : 'cart-nav-link'}>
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

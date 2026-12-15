import React from 'react';
import { Link } from 'react-router-dom';
import { getAuthenticatedUser } from '../components/ProtectedRoute';

const Profile = () => {
  const user = getAuthenticatedUser();

  return (
    <main className="page-container">
      <div className="profile-wrapper">
        <div className="cart-card profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="auth-badge">🏎️ Paddock Member</span>
              <h2>{user?.name || 'Member Profile'}</h2>
              <p className="checkout-subtitle">{user?.email}</p>
            </div>
          </div>
          <Link to="/" className="outline-btn">← Back to Home</Link>
        </div>
      </div>
    </main>
  );
};

export default Profile;

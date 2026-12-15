import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AUTH_STORAGE_KEY,
  USERS_STORAGE_KEY,
  getAuthenticatedUser
} from '../components/ProtectedRoute';
import PrimaryButton from '../components/PrimaryButton';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (getAuthenticatedUser()) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      setErrorMsg('Please enter your password (at least 4 characters).');
      return;
    }

    const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
    const users = rawUsers ? JSON.parse(rawUsers) : [];
    const matchedUser = Array.isArray(users)
      ? users.find((u) => u.email.toLowerCase() === trimmedEmail)
      : null;

    if (matchedUser && matchedUser.password !== password) {
      setErrorMsg('Incorrect password for this account.');
      return;
    }

    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        email: trimmedEmail,
        name: matchedUser?.name || ''
      })
    );
    navigate(redirectTo, { replace: true });
  };

  return (
    <main className="page-container auth-page">
      <div className="auth-card">
        <div className="auth-badge">🏎️ Member Access</div>
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to access your Paddock Member account.</p>

        {errorMsg && <div className="error-box">{errorMsg}</div>}

        <form onSubmit={handleLoginSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="custom-input"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="custom-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <PrimaryButton type="submit" className="auth-submit-btn">
            Sign In
          </PrimaryButton>
        </form>

        <p className="auth-switch-text">
          New to Verstappen Tour? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;

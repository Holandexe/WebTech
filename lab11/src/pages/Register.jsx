import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AUTH_STORAGE_KEY,
  USERS_STORAGE_KEY,
  getAuthenticatedUser
} from '../components/ProtectedRoute';
import PrimaryButton from '../components/PrimaryButton';

const Register = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (getAuthenticatedUser()) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
    const users = rawUsers ? JSON.parse(rawUsers) : [];
    const safeUsers = Array.isArray(users) ? users : [];

    const filtered = safeUsers.filter((u) => u.email.toLowerCase() !== trimmedEmail);
    filtered.push({ name: name.trim(), email: trimmedEmail, password });

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(filtered));
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ email: trimmedEmail, name: name.trim() })
    );
    navigate('/', { replace: true });
  };

  return (
    <main className="page-container auth-page">
      <div className="auth-card">
        <div className="auth-badge">🏁 Join the Paddock</div>
        <h2>Create Your Account</h2>

        {errorMsg && <div className="error-box">{errorMsg}</div>}

        <form onSubmit={handleRegisterSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className="custom-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              type="email"
              className="custom-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              className="custom-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              type="password"
              className="custom-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <PrimaryButton type="submit" className="auth-submit-btn">
            Create Account
          </PrimaryButton>
        </form>

        <p className="auth-switch-text">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;

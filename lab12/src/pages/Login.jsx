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
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (getAuthenticatedUser()) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    document.title = 'Sign In | Verstappen Tour';
    return () => {
      document.title = 'Verstappen Tour';
    };
  }, []);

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

    setIsLoading(true);
    setTimeout(() => {
      try {
        const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
        const users = rawUsers ? JSON.parse(rawUsers) : [];
        const matchedUser = Array.isArray(users)
          ? users.find((u) => u.email.toLowerCase() === trimmedEmail)
          : null;

        if (matchedUser && matchedUser.password !== password) {
          setErrorMsg('Incorrect password for this account.');
          setIsLoading(false);
          return;
        }

        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({
            email: trimmedEmail,
            name: matchedUser?.name || '',
            phoneCode: matchedUser?.phoneCode || '+380',
            phoneNumber: matchedUser?.phoneNumber || '',
            city: matchedUser?.city || '',
            favoriteDriver: matchedUser?.favoriteDriver || ''
          })
        );
        setIsLoading(false);
        navigate(redirectTo, { replace: true });
      } catch (err) {
        setErrorMsg('Unable to sign in right now. Please try again.');
        setIsLoading(false);
      }
    }, 250);
  };

  return (
    <main className="page-container auth-page">
      <div className="auth-card">
        <div className="auth-badge">🏎️ Member Access</div>
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">
          Sign in to manage your Grand Prix bookings and speed up checkout.
        </p>

        {errorMsg && <div className="error-box" style={{ margin: '0 0 20px 0' }}>{errorMsg}</div>}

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

          <PrimaryButton type="submit" disabled={isLoading} className="auth-submit-btn">
            {isLoading ? 'Signing in...' : 'Sign In'}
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

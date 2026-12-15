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
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (getAuthenticatedUser()) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    document.title = 'Create Account | Verstappen Tour';
    return () => {
      document.title = 'Verstappen Tour';
    };
  }, []);

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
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

    setIsLoading(true);
    setTimeout(() => {
      try {
        const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
        const users = rawUsers ? JSON.parse(rawUsers) : [];
        const safeUsers = Array.isArray(users) ? users : [];

        const newUserObj = {
          name: name.trim(),
          email: trimmedEmail,
          password,
          phoneCode: '+380',
          phoneNumber: '',
          city: '',
          favoriteDriver: ''
        };

        const filtered = safeUsers.filter((u) => u.email.toLowerCase() !== trimmedEmail);
        filtered.push(newUserObj);

        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(filtered));
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({
            email: trimmedEmail,
            name: name.trim(),
            phoneCode: '+380',
            phoneNumber: '',
            city: '',
            favoriteDriver: ''
          })
        );
        setIsLoading(false);
        navigate('/', { replace: true });
      } catch (err) {
        setErrorMsg('Unable to create account right now. Please try again.');
        setIsLoading(false);
      }
    }, 250);
  };

  return (
    <main className="page-container auth-page">
      <div className="auth-card">
        <div className="auth-badge">🏁 Join the Paddock</div>
        <h2>Create Your Account</h2>
        <p className="auth-subtitle">
          Save your traveler profile and book your next Formula 1 weekend in seconds.
        </p>

        {errorMsg && <div className="error-box" style={{ margin: '0 0 20px 0' }}>{errorMsg}</div>}

        <form onSubmit={handleRegisterSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className="custom-input"
              placeholder="e.g. Max Verstappen"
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
              placeholder="name@example.com"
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
              placeholder="At least 4 characters"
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
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <PrimaryButton type="submit" disabled={isLoading} className="auth-submit-btn">
            {isLoading ? 'Creating account...' : 'Create Account'}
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

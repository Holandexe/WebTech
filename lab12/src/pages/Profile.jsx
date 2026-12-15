import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getAuthenticatedUser,
  saveAuthenticatedUser,
  COUNTRY_DIAL_CODES,
  ORDERS_STORAGE_KEY
} from '../components/ProtectedRoute';
import PrimaryButton from '../components/PrimaryButton';

const F1_TEAMS_DRIVERS = [
  { team: 'Red Bull Racing', drivers: ['Max Verstappen (#3)', 'Isack Hadjar (#6)'] },
  { team: 'Ferrari', drivers: ['Charles Leclerc (#16)', 'Lewis Hamilton (#44)'] },
  { team: 'McLaren', drivers: ['Lando Norris (#1)', 'Oscar Piastri (#81)'] },
  { team: 'Mercedes', drivers: ['George Russell (#63)', 'Kimi Antonelli (#12)'] },
  { team: 'Aston Martin', drivers: ['Fernando Alonso (#14)', 'Lance Stroll (#18)'] },
  { team: 'Alpine', drivers: ['Pierre Gasly (#10)', 'Franco Colapinto (#43)'] },
  { team: 'Williams', drivers: ['Alexander Albon (#23)', 'Carlos Sainz (#55)'] },
  { team: 'Racing Bulls', drivers: ['Liam Lawson (#30)', 'Arvid Lindblad (#41)'] },
  { team: 'Haas', drivers: ['Esteban Ocon (#31)', 'Oliver Bearman (#87)'] },
  { team: 'Audi', drivers: ['Nico Hülkenberg (#27)', 'Gabriel Bortoleto (#5)'] },
  { team: 'Cadillac', drivers: ['Sergio Pérez (#11)', 'Valtteri Bottas (#77)'] }
];

const Profile = () => {
  const currentUser = getAuthenticatedUser();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phoneCode, setPhoneCode] = useState(currentUser?.phoneCode || '+380');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [favoriteDriver, setFavoriteDriver] = useState(currentUser?.favoriteDriver || '');

  const [myOrders, setMyOrders] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    document.title = 'My Profile | Verstappen Tour';
    return () => {
      document.title = 'Verstappen Tour';
    };
  }, []);

  useEffect(() => {
    try {
      const rawOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      const allOrders = rawOrders ? JSON.parse(rawOrders) : [];
      if (Array.isArray(allOrders) && currentUser?.email) {
        const userEmail = currentUser.email.trim().toLowerCase();
        const filtered = allOrders.filter(
          (order) => order.customer?.email?.trim().toLowerCase() === userEmail
        );
        setMyOrders(filtered);
      }
    } catch (err) {
      setMyOrders([]);
    }
  }, [currentUser?.email]);

  const selectedDialObj =
    COUNTRY_DIAL_CODES.find((d) => d.code === phoneCode) || COUNTRY_DIAL_CODES[0];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedBanner(false);

    if (name.trim() && name.trim().length < 2) {
      setErrorMsg('Full name must be at least 2 characters long.');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const cleanDigits = phoneNumber.trim().replace(/\s+/g, '');
    if (cleanDigits && !/^[0-9]{9,12}$/.test(cleanDigits)) {
      setErrorMsg('Phone number must contain 9 to 12 digits (without country code).');
      return;
    }

    saveAuthenticatedUser({
      name: name.trim(),
      email: trimmedEmail,
      phoneCode,
      phoneNumber: cleanDigits,
      city: city.trim(),
      favoriteDriver
    });

    setPhoneNumber(cleanDigits);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <main className="page-container">
      <div className="profile-wrapper">
        <div className="cart-card profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {(name || email || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="auth-badge" style={{ marginBottom: '6px' }}>🏎️ Paddock Member</span>
              <h2>Account Settings</h2>
              <p className="checkout-subtitle">
                Manage your personal details. Saved contact info automatically fills in during checkout.
              </p>
            </div>
          </div>

          {errorMsg && <div className="error-box">{errorMsg}</div>}
          {savedBanner && (
            <div className="success-banner">
              ✓ Profile updated! Your details will auto-fill at checkout.
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="formik-form">
            <div className="form-field">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                type="text"
                className="custom-input"
                placeholder="e.g. Ivan Kupybida"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-email">Email Address</label>
              <input
                id="prof-email"
                type="email"
                className="custom-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-phone">Default Phone Number</label>
              <div className="phone-input-group">
                <select
                  id="prof-phone-code"
                  aria-label="Country code"
                  className="custom-select phone-code-select"
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                >
                  {COUNTRY_DIAL_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.flag} {item.code} ({item.country})
                    </option>
                  ))}
                </select>
                <input
                  id="prof-phone"
                  type="tel"
                  className="custom-input phone-number-input"
                  placeholder={selectedDialObj.placeholder}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
              <small className="field-hint">
                Select your country code (e.g. +380 for Ukraine) and enter your mobile number.
              </small>
            </div>

            <div className="form-field">
              <label htmlFor="prof-city">Default Departure City</label>
              <input
                id="prof-city"
                type="text"
                className="custom-input"
                placeholder="e.g. Lviv"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-driver">Favorite F1 Driver (2026 Grid)</label>
              <select
                id="prof-driver"
                className="custom-select"
                value={favoriteDriver}
                onChange={(e) => setFavoriteDriver(e.target.value)}
              >
                <option value="">— Select a driver —</option>
                {F1_TEAMS_DRIVERS.map((group) => (
                  <optgroup key={group.team} label={group.team}>
                    {group.drivers.map((drv) => (
                      <option key={drv} value={drv}>
                        {drv}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="cart-actions" style={{ marginTop: '10px' }}>
              <Link to="/" className="outline-btn">← Back to Home</Link>
              <PrimaryButton type="submit">Save Profile Changes</PrimaryButton>
            </div>
          </form>
        </div>

        <div className="cart-card profile-orders-card">
          <div className="section-header" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '24px' }}>My Bookings ({myOrders.length})</h2>
              <p className="checkout-subtitle">Your confirmed Grand Prix packages and tickets.</p>
            </div>
            <Link to="/catalog" className="outline-btn">+ Book New Tour</Link>
          </div>

          {myOrders.length === 0 ? (
            <div className="empty-cart" style={{ padding: '35px 15px' }}>
              <div className="empty-cart-icon" style={{ fontSize: '42px' }}>🎟️</div>
              <h3>No bookings yet</h3>
              <p>You haven't purchased any Formula 1 tours with this account yet.</p>
              <Link to="/catalog" className="primary-btn">Explore Catalog</Link>
            </div>
          ) : (
            <div className="orders-history-list">
              {myOrders.map((order) => (
                <div key={order.orderNumber} className="order-history-card">
                  <div className="order-history-top">
                    <div>
                      <span className="order-number-badge">#{order.orderNumber}</span>
                      <span className="order-date-text">{order.createdAt}</span>
                    </div>
                    <div className="order-total-badge">€{order.totalAmount}</div>
                  </div>

                  <div className="order-history-meta">
                    <span>🏙️ Departure: <strong>{order.customer?.city}</strong></span>
                    <span>👥 Travelers: <strong>{order.customer?.guestsCount}</strong></span>
                    {order.discountApplied && order.discountLabel && (
                      <span className="tag-vip">🏷️ {order.discountLabel}</span>
                    )}
                  </div>

                  <div className="order-history-items">
                    {order.items?.map((item) => (
                      <div key={item.cartItemId} className="order-mini-item">
                        <img src={item.image} alt={item.title} className="order-mini-img" />
                        <div className="order-mini-info">
                          <Link to={`/item/${item.id}`} className="order-mini-title">
                            {item.title}
                          </Link>
                          <div className="order-mini-sub">
                            <span>🌍 {item.country}</span>
                            <span>• 📅 {item.days} Days</span>
                            <span>• {item.paddockPass ? '🏆 Paddock Pass VIP' : '🪑 Grandstand'}</span>
                            <span>• ×{item.quantity}</span>
                          </div>
                        </div>
                        <div className="order-mini-price">
                          €{item.price * item.quantity}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Profile;

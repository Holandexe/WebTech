import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const LAST_ORDER_KEY = 'verstappen_tour_last_order';

const Success = () => {
  const location = useLocation();
  const navigate = useNavigate();

  let order = location.state?.order || null;
  if (!order) {
    try {
      const saved = sessionStorage.getItem(LAST_ORDER_KEY);
      if (saved) {
        order = JSON.parse(saved);
      }
    } catch (err) {
      order = null;
    }
  }

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.title = 'Booking Confirmed | Verstappen Tour';
    return () => {
      document.title = 'Verstappen Tour';
    };
  }, []);

  const handleNavigateTop = (path) => {
    navigate(path);
    setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, 0);
  };

  return (
    <main className="page-container cart-page">
      <div className="cart-steps">
        <span className="step">01. Cart</span>
        <span className="step">02. Checkout</span>
        <span className="step active">03. Done</span>
      </div>

      <div className="cart-card success-card">
        <div className="success-icon">🏆</div>
        <h2>Booking Confirmed!</h2>
        <p className="success-lead">
          Thank you for booking with <strong>Verstappen Tour</strong>. Your Formula 1 weekend is locked in.
        </p>

        {order ? (
          <div className="order-receipt">
            <div className="receipt-row">
              <span>Order Reference:</span>
              <strong>#{order.orderNumber}</strong>
            </div>
            <div className="receipt-row">
              <span>Passenger:</span>
              <strong>{order.customer.fullName}</strong>
            </div>
            <div className="receipt-row">
              <span>Email:</span>
              <strong>{order.customer.email}</strong>
            </div>
            <div className="receipt-row">
              <span>Phone:</span>
              <strong>{order.customer.phone}</strong>
            </div>
            <div className="receipt-row">
              <span>Departure City:</span>
              <strong>{order.customer.city}</strong>
            </div>
            <div className="receipt-row">
              <span>Travelers:</span>
              <strong>{order.customer.guestsCount}</strong>
            </div>
            {order.discountApplied && order.discountLabel && (
              <div className="receipt-row">
                <span>Promo Discount:</span>
                <strong style={{ color: '#237804' }}>{order.discountLabel}</strong>
              </div>
            )}
            <div className="receipt-row total-row">
              <span>Total Paid:</span>
              <strong>€{order.totalAmount}</strong>
            </div>
          </div>
        ) : null}

        <div className="cart-actions" style={{ justifyContent: 'center', gap: '16px', marginTop: '30px' }}>
          <button
            type="button"
            className="outline-btn"
            onClick={() => handleNavigateTop('/')}
          >
            Back to Home
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => handleNavigateTop('/catalog')}
          >
            Browse More Tours
          </button>
        </div>
      </div>
    </main>
  );
};

export default Success;

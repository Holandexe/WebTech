import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  clearCart
} from '../redux/actions';
import PrimaryButton from '../components/PrimaryButton';

const Cart = () => {
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.items);
  const dispatch = useDispatch();

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main className="page-container cart-page">
      <div className="cart-steps">
        <span className="step active">01. Cart</span>
        <span className="step">02. Checkout</span>
        <span className="step">03. Done</span>
      </div>

      <div className="cart-card">
        <div className="section-header" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Shopping Cart</h2>
          {cartItems.length > 0 && (
            <button className="outline-btn" onClick={() => dispatch(clearCart())}>
              Clear Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't chosen your next Formula 1 Grand Prix yet.</p>
            <Link to="/catalog" className="primary-btn">Explore Tours</Link>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {cartItems.map((item) => (
                <div key={item.cartItemId} className="cart-item">
                  <img src={item.image} alt={item.title} className="cart-item-img" />

                  <div className="cart-item-info">
                    <Link to={`/item/${item.id}`} className="cart-item-title">
                      {item.title}
                    </Link>
                    <p className="cart-item-meta">
                      <span>🌍 {item.country}</span>
                      <span>📅 {item.days} Days</span>
                      <span className={item.paddockPass ? 'tag-vip' : 'tag-std'}>
                        {item.paddockPass ? '🎟️ Paddock Club™ VIP' : 'Standard Grandstand'}
                      </span>
                    </p>
                    <p className="cart-item-unit-price">€{item.price} / person</p>
                  </div>

                  <div className="cart-item-qty">
                    <button
                      className="qty-btn"
                      onClick={() => dispatch(decrementQuantity(item.cartItemId))}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => dispatch(incrementQuantity(item.cartItemId))}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <div className="cart-item-subtotal">
                    €{item.price * item.quantity}
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => dispatch(removeFromCart(item.cartItemId))}
                    title="Remove item"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-total-row">
                <span>Total amount:</span>
                <strong>€{totalAmount}</strong>
              </div>
              <div className="cart-actions">
                <Link to="/catalog" className="outline-btn">← To Shop</Link>
                <PrimaryButton onClick={() => navigate('/checkout')}>
                  Continue to Checkout →
                </PrimaryButton>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default Cart;

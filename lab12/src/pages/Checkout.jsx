import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { clearCart } from '../redux/actions';
import {
  getAuthenticatedUser,
  COUNTRY_DIAL_CODES,
  ORDERS_STORAGE_KEY
} from '../components/ProtectedRoute';
import FormErrorSummary from '../components/FormErrorSummary';
import PrimaryButton from '../components/PrimaryButton';

const LAST_ORDER_KEY = 'verstappen_tour_last_order';

const PROMO_CODES = {
  MAX33: {
    driver: 'Max Verstappen',
    baseDiscount: 0.10,
    homeDiscount: 0.30,
    homeCountries: ['Netherlands', 'Belgium']
  },
  CHARLES16: {
    driver: 'Charles Leclerc',
    baseDiscount: 0.10,
    homeDiscount: 0.30,
    homeCountries: ['Monaco', 'Italy']
  },
  LANDO4: {
    driver: 'Lando Norris',
    baseDiscount: 0.10,
    homeDiscount: 0.30,
    homeCountries: ['United Kingdom']
  },
  LEWIS44: {
    driver: 'Lewis Hamilton',
    baseDiscount: 0.10,
    homeDiscount: 0.30,
    homeCountries: ['United Kingdom', 'Italy']
  },
  FERNANDO14: {
    driver: 'Fernando Alonso',
    baseDiscount: 0.10,
    homeDiscount: 0.30,
    homeCountries: ['Spain']
  },
  CHECO11: {
    driver: 'Sergio Pérez',
    baseDiscount: 0.10,
    homeDiscount: 0.30,
    homeCountries: ['Mexico']
  },
  F1START: {
    driver: 'All Drivers',
    baseDiscount: 0.10,
    homeDiscount: 0.10,
    homeCountries: []
  }
};

const calculateOrderPricing = (cartItems, travelers, rawPromoCode) => {
  const code = (rawPromoCode || '').trim().toUpperCase();
  const promo = PROMO_CODES[code] || null;

  let originalTotal = 0;
  let discountedTotal = 0;
  let hasHomeBonus = false;

  cartItems.forEach((item) => {
    const itemSubtotal = item.price * item.quantity * travelers;
    originalTotal += itemSubtotal;

    if (!promo) {
      discountedTotal += itemSubtotal;
      return;
    }

    const isHomeGP = promo.homeCountries.includes(item.country);
    if (isHomeGP) {
      hasHomeBonus = true;
    }
    const rate = isHomeGP ? promo.homeDiscount : promo.baseDiscount;
    discountedTotal += itemSubtotal * (1 - rate);
  });

  const finalTotal = Math.round(discountedTotal);
  const savedAmount = Math.max(0, Math.round(originalTotal - finalTotal));

  return {
    code,
    promo,
    originalTotal: Math.round(originalTotal),
    finalTotal,
    savedAmount,
    hasHomeBonus
  };
};

const checkoutSchema = Yup.object().shape({
  fullName: Yup.string()
    .trim()
    .min(3, 'Must be at least 3 characters long')
    .max(50, 'Must be 50 characters or fewer')
    .matches(/^[A-Za-zА-Яа-яЁёІіЇїЄєҐґ' -]+$/, 'Only letters, spaces, apostrophes, and hyphens are allowed')
    .required('Full name is required'),
  email: Yup.string()
    .trim()
    .max(100, 'Email must be 100 characters or fewer')
    .matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, 'Must be a valid email address (e.g. name@example.com)')
    .required('Email address is required'),
  phoneCode: Yup.string()
    .trim()
    .matches(/^\+[0-9]{1,4}$/, 'Select a valid country code (e.g. +380)')
    .required('Country code is required'),
  phone: Yup.string()
    .trim()
    .matches(/^[0-9 ]{9,16}$/, 'Phone number must contain only digits (9 to 12 digits after country code)')
    .test('digits-length', 'Phone number must have between 9 and 12 digits', (val) => {
      if (!val) return false;
      const digitsOnly = val.replace(/\s+/g, '');
      return digitsOnly.length >= 9 && digitsOnly.length <= 12;
    })
    .required('Phone number is required'),
  city: Yup.string()
    .trim()
    .min(2, 'City name must be at least 2 characters long')
    .max(40, 'City name must be 40 characters or fewer')
    .matches(/^[A-Za-zА-Яа-яЁёІіЇїЄєҐґ -]+$/, 'City name must contain only letters and spaces')
    .required('Departure city is required'),
  guestsCount: Yup.number()
    .typeError('Number of travelers must be a valid number')
    .integer('Number of travelers must be a whole number')
    .min(1, 'At least 1 traveler is required')
    .max(20, 'Maximum 20 travelers per single booking')
    .required('Number of travelers is required'),
  promoCode: Yup.string()
    .trim()
    .max(12, 'Promo code must be at most 12 characters')
    .matches(/^[A-Za-z0-9]*$/, 'Promo code may only contain Latin letters and digits')
});

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.items);
  const authUser = getAuthenticatedUser();

  useEffect(() => {
    document.title = 'Checkout | Verstappen Tour';
    return () => {
      document.title = 'Verstappen Tour';
    };
  }, []);

  if (cartItems.length === 0) {
    return (
      <main className="page-container cart-page">
        <div className="cart-card empty-cart">
          <div className="empty-cart-icon">🏁</div>
          <h3>No tours in your cart to check out</h3>
          <p>Add a Grand Prix package first so we can prepare your booking.</p>
          <Link to="/catalog" className="primary-btn">Go to Catalog</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container cart-page">
      <div className="cart-steps">
        <span className="step">01. Cart</span>
        <span className="step active">02. Checkout</span>
        <span className="step">03. Done</span>
      </div>

      <div className="checkout-grid">
        <div className="cart-card checkout-form-card">
          <div className="checkout-header-row">
            <div>
              <h2>Passenger & Booking Details</h2>
              <p className="checkout-subtitle">
                Complete your details below to confirm your Grand Prix reservation.
              </p>
            </div>
            {authUser ? (
              <div className="guest-notice">
                Auto-filled from <Link to="/profile">your profile</Link>
              </div>
            ) : (
              <div className="guest-notice">
                Booking as guest • <Link to="/login">Sign in</Link>
              </div>
            )}
          </div>

          <Formik
            initialValues={{
              fullName: authUser?.name || '',
              email: authUser?.email || '',
              phoneCode: authUser?.phoneCode || '+380',
              phone: authUser?.phoneNumber || '',
              city: authUser?.city || '',
              guestsCount: 1,
              promoCode: ''
            }}
            validationSchema={checkoutSchema}
            onSubmit={(values, { setSubmitting }) => {
              const travelers = Number(values.guestsCount);
              const pricing = calculateOrderPricing(cartItems, travelers, values.promoCode);

              const cleanPhone = values.phone.trim().replace(/\s+/g, '');
              const fullFormattedPhone = `${values.phoneCode} ${cleanPhone}`;

              const orderSummary = {
                orderNumber: `VT-${Math.floor(100000 + Math.random() * 900000)}`,
                customer: {
                  fullName: values.fullName.trim(),
                  email: values.email.trim().toLowerCase(),
                  phone: fullFormattedPhone,
                  city: values.city.trim(),
                  guestsCount: travelers,
                  promoCode: pricing.promo ? pricing.code : ''
                },
                items: cartItems,
                discountApplied: Boolean(pricing.promo),
                discountLabel: pricing.promo
                  ? `${pricing.code} (-€${pricing.savedAmount}${pricing.hasHomeBonus ? ' • 30% Home GP' : ' • 10%'})`
                  : '',
                totalAmount: pricing.finalTotal,
                createdAt: new Date().toLocaleString()
              };

              try {
                sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(orderSummary));

                const rawOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
                const allOrders = rawOrders ? JSON.parse(rawOrders) : [];
                const updatedOrders = Array.isArray(allOrders)
                  ? [orderSummary, ...allOrders]
                  : [orderSummary];
                localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
              } catch (err) {
                // ignore storage errors
              }

              dispatch(clearCart());
              setSubmitting(false);
              navigate('/success', { state: { order: orderSummary } });
            }}
          >
            {({ values, errors, touched, submitCount, isSubmitting, setFieldValue }) => {
              const travelers = Number(values.guestsCount) > 0 ? Number(values.guestsCount) : 1;
              const pricing = calculateOrderPricing(cartItems, travelers, values.promoCode);

              const selectedDialObj =
                COUNTRY_DIAL_CODES.find((d) => d.code === values.phoneCode) ||
                COUNTRY_DIAL_CODES[0];

              return (
                <Form className="formik-form" noValidate>
                  <FormErrorSummary
                    errors={errors}
                    touched={touched}
                    submitCount={submitCount}
                  />

                  <div className="form-field">
                    <label htmlFor="fullName">Full Name *</label>
                    <Field
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="e.g. Max Verstappen"
                      className={`custom-input ${errors.fullName && (touched.fullName || submitCount > 0) ? 'input-error' : ''}`}
                    />
                    {errors.fullName && (touched.fullName || submitCount > 0) && (
                      <span className="field-error-text">{errors.fullName}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="email">Email Address *</label>
                    <Field
                      id="email"
                      name="email"
                      type="email"
                      placeholder="e.g. guest@verstappentour.com"
                      className={`custom-input ${errors.email && (touched.email || submitCount > 0) ? 'input-error' : ''}`}
                    />
                    {errors.email && (touched.email || submitCount > 0) && (
                      <span className="field-error-text">{errors.email}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="phone">Phone Number *</label>
                    <div className="phone-input-group">
                      <Field
                        as="select"
                        id="phoneCode"
                        name="phoneCode"
                        aria-label="Country code"
                        className="custom-select phone-code-select"
                      >
                        {COUNTRY_DIAL_CODES.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.flag} {item.code} ({item.country})
                          </option>
                        ))}
                      </Field>
                      <Field
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder={selectedDialObj.placeholder}
                        className={`custom-input phone-number-input ${errors.phone && (touched.phone || submitCount > 0) ? 'input-error' : ''}`}
                      />
                    </div>
                    {errors.phone && (touched.phone || submitCount > 0) && (
                      <span className="field-error-text">{errors.phone}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="city">Departure City *</label>
                    <Field
                      id="city"
                      name="city"
                      type="text"
                      placeholder="e.g. Lviv"
                      className={`custom-input ${errors.city && (touched.city || submitCount > 0) ? 'input-error' : ''}`}
                    />
                    {errors.city && (touched.city || submitCount > 0) && (
                      <span className="field-error-text">{errors.city}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="guestsCount">Number of Travelers (1–20) *</label>
                    <input
                      id="guestsCount"
                      name="guestsCount"
                      type="number"
                      min="1"
                      max="20"
                      value={values.guestsCount}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setFieldValue('guestsCount', raw === '' ? '' : Number(raw));
                      }}
                      className={`custom-input ${errors.guestsCount && (touched.guestsCount || submitCount > 0) ? 'input-error' : ''}`}
                    />
                    {errors.guestsCount && (touched.guestsCount || submitCount > 0) && (
                      <span className="field-error-text">{errors.guestsCount}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="promoCode">Promo Code (optional)</label>
                    <Field
                      id="promoCode"
                      name="promoCode"
                      type="text"
                      placeholder="e.g. MAX33, CHARLES16, LANDO4"
                      className={`custom-input ${errors.promoCode && (touched.promoCode || submitCount > 0) ? 'input-error' : ''}`}
                    />
                    <small className="field-hint">
                      Try <strong>MAX33</strong>, <strong>CHARLES16</strong>, <strong>LANDO4</strong>, <strong>LEWIS44</strong>, <strong>FERNANDO14</strong>, <strong>CHECO11</strong> (30% off driver's home GP, 10% off others) or <strong>F1START</strong> (10% off).
                    </small>
                    {errors.promoCode && (touched.promoCode || submitCount > 0) && (
                      <span className="field-error-text">{errors.promoCode}</span>
                    )}
                    {!errors.promoCode && pricing.code && !pricing.promo && (
                      <span className="field-error-text">
                        Promo code "{pricing.code}" is not active.
                      </span>
                    )}
                  </div>

                  <div className="checkout-summary-banner">
                    <div>
                      <span>Estimated Total ({travelers} {travelers === 1 ? 'traveler' : 'travelers'}):</span>
                      {pricing.promo && (
                        <small className="promo-applied">
                          ✓ {pricing.code} ({pricing.driver}):{' '}
                          {pricing.hasHomeBonus
                            ? '30% Home GP bonus applied!'
                            : '10% standard discount applied'}{' '}
                          (−€{pricing.savedAmount})
                        </small>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      {pricing.promo && (
                        <small style={{ textDecoration: 'line-through', color: '#888', display: 'block' }}>
                          €{pricing.originalTotal}
                        </small>
                      )}
                      <strong>€{pricing.finalTotal}</strong>
                    </div>
                  </div>

                  <div className="cart-actions">
                    <Link to="/cart" className="outline-btn">← Back to Cart</Link>
                    <PrimaryButton type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Processing...' : 'Confirm & Pay'}
                    </PrimaryButton>
                  </div>
                </Form>
              );
            }}
          </Formik>
        </div>
      </div>
    </main>
  );
};

export default Checkout;

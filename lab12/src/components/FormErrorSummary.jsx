import React from 'react';

const FIELD_LABELS = {
  fullName: 'Full Name',
  email: 'Email Address',
  phoneCode: 'Country Dial Code',
  phone: 'Phone Number',
  city: 'Departure City',
  guestsCount: 'Number of Travelers',
  promoCode: 'Promo Code'
};

const FormErrorSummary = ({ errors = {}, touched = {}, submitCount = 0 }) => {
  const visibleErrors = Object.entries(errors).filter(([field, msg]) => {
    if (!msg) return false;
    return Boolean(touched[field]) || submitCount > 0;
  });

  if (visibleErrors.length === 0) {
    return null;
  }

  return (
    <div className="form-error-summary" role="alert">
      <h4>⚠️ Please check the following details:</h4>
      <ul>
        {visibleErrors.map(([field, message]) => (
          <li key={field}>
            <strong>{FIELD_LABELS[field] || field}:</strong> {message}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FormErrorSummary;

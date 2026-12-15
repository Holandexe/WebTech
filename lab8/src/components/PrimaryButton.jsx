import React from 'react';

const PrimaryButton = ({ children, onClick, type = 'button', disabled = false, className = '' }) => {
  return (
    <button type={type} disabled={disabled} className={`primary-btn ${className}`} onClick={onClick}>
      {children}
    </button>
  );
};

export default PrimaryButton;

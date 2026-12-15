import React from 'react';

const Input = ({ type = 'text', name, id, placeholder, value, onChange, onBlur, className = '' }) => {
  return (
    <input
      type={type}
      name={name}
      id={id}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`custom-input ${className}`}
    />
  );
};

export default Input;

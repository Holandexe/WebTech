import React from 'react';

const Select = ({ options, value, onChange, className = '' }) => {
  return (
    <select className={`custom-select ${className}`} value={value} onChange={onChange}>
      {options.map(opt => (
        <option key={opt.value || opt} value={opt.value || opt}>
          {opt.label || opt}
        </option>
      ))}
    </select>
  );
};

export default Select;

import React from 'react';

const Loader = ({ text = 'Loading tours...' }) => {
  return (
    <div className="loader-container">
      <div className="spinner"></div>
      <span>{text}</span>
    </div>
  );
};

export default Loader;

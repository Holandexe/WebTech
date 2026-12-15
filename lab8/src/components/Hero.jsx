import React from 'react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1>Feel the Apex.</h1>
        <p>Book your ultimate racing weekend with Verstappen Tour for the 2026-2027 seasons.</p>
        <Link to="/catalog" className="primary-btn">Explore Tours</Link>
      </div>
    </section>
  );
};

export default Hero;

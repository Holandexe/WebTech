import React from 'react';

const Header = () => {
  return (
    <header className="header">
      <a href="#top" className="logo">Verstappen Tour</a>
      <nav className="nav-menu">
        <ul>
          <li><a href="#top" className="active">🏠 Home</a></li>
          <li><a href="#tours">🏁 Catalog</a></li>
          <li><a href="#cart">🛒 Cart</a></li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;

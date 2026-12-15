import React from 'react';

const Header = ({ activeTab, onChangeTab }) => {
  return (
    <header className="header">
      <a href="#home" className="logo" onClick={(e) => { e.preventDefault(); onChangeTab('home'); }}>
        Verstappen Tour
      </a>
      <nav className="nav-menu">
        <ul>
          <li>
            <a
              href="#home"
              className={activeTab === 'home' ? 'active' : ''}
              onClick={(e) => { e.preventDefault(); onChangeTab('home'); }}
            >
              🏠 Home
            </a>
          </li>
          <li>
            <a
              href="#catalog"
              className={activeTab === 'catalog' ? 'active' : ''}
              onClick={(e) => { e.preventDefault(); onChangeTab('catalog'); }}
            >
              🏁 Catalog
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;

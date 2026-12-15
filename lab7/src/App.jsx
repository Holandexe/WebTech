import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="App">
      <Header activeTab={activeTab} onChangeTab={setActiveTab} />
      {activeTab === 'home' ? <Home /> : <Catalog />}
      <Footer />
    </div>
  );
}

export default App;

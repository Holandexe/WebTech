import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import TourCard from './components/TourCard';
import Footer from './components/Footer';
import { TOURS_DATA } from './data/toursData';
import './App.css';

function App() {
  const popularTours = TOURS_DATA.filter((tour) => tour.isPopular);

  return (
    <div className="App" id="top">
      <Header />
      <main className="home">
        <Hero />
        <section className="page-container" id="tours">
          <div className="section-header">
            <h2>Trending Tours</h2>
          </div>
          <div className="items-grid">
            {popularTours.map((tour) => (
              <TourCard key={tour.id} {...tour} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default App;

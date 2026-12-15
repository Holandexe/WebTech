import React, { useState } from 'react';
import Hero from '../components/Hero';
import TourCard from '../components/TourCard';
import PrimaryButton from '../components/PrimaryButton';
import { TOURS_DATA } from '../data/toursData';

const Home = () => {
  const [visibleCount, setVisibleCount] = useState(3);
  const popularTours = TOURS_DATA.filter((t) => t.isPopular);

  return (
    <main className="home">
      <Hero />
      <section className="page-container" id="tours">
        <div className="section-header">
          <h2>Trending Tours</h2>
        </div>

        <div className="items-grid">
          {popularTours.slice(0, visibleCount).map((tour) => (
            <TourCard key={tour.id} {...tour} />
          ))}
        </div>

        {visibleCount < popularTours.length && (
          <div style={{ textAlign: 'center' }}>
            <PrimaryButton onClick={() => setVisibleCount((prev) => prev + 3)}>
              Show More
            </PrimaryButton>
          </div>
        )}
      </section>
    </main>
  );
};

export default Home;

import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import TourCard from '../components/TourCard';
import PrimaryButton from '../components/PrimaryButton';
import Loader from '../components/Loader';
import { fetchTours } from '../api/toursApi';

const Home = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(3);

  useEffect(() => {
    const loadTours = async () => {
      try {
        setLoading(true);
        const data = await fetchTours();
        setTours(data);
        setError(null);
      } catch (err) {
        setError('Unable to load tours at the moment. Please start backend server on port 5000.');
      } finally {
        setLoading(false);
      }
    };

    loadTours();
  }, []);

  const popularTours = tours.filter((t) => t.isPopular);

  return (
    <main className="home">
      <Hero />
      <section className="page-container">
        <div className="section-header">
          <h2>Trending Tours</h2>
        </div>

        {loading && <Loader text="Loading trending tours..." />}
        {error && <div className="error-box">{error}</div>}

        {!loading && !error && (
          <>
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
          </>
        )}
      </section>
    </main>
  );
};

export default Home;

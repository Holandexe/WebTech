import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PrimaryButton from '../components/PrimaryButton';
import TourCard from '../components/TourCard';
import Loader from '../components/Loader';
import { fetchTourById, fetchTours } from '../api/toursApi';

const ItemPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tour, setTour] = useState(null);
  const [similarTours, setSimilarTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const loadTourData = async () => {
      try {
        setLoading(true);
        const [tourData, allTours] = await Promise.all([
          fetchTourById(id),
          fetchTours()
        ]);
        setTour(tourData);
        setSimilarTours(allTours.filter((t) => t.id !== tourData.id).slice(0, 3));
        setError(null);
      } catch (err) {
        setTour(null);
        setError('Tour not found or temporarily unavailable.');
      } finally {
        setLoading(false);
      }
    };

    loadTourData();
  }, [id]);

  if (loading) {
    return (
      <main className="page-container item-page">
        <Loader text="Loading tour details..." />
      </main>
    );
  }

  if (error || !tour) {
    return (
      <main className="page-container">
        <div style={{ textAlign: 'center', marginTop: '100px' }}>
          <h2>🏎️ Oops! Tour not found.</h2>
          <p>{error}</p>
          <PrimaryButton onClick={() => navigate('/catalog')}>Back to Catalog</PrimaryButton>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container item-page">
      <div className="breadcrumbs" style={{ marginBottom: '20px', color: '#888', fontSize: '14px' }}>
        <Link to="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link> /
        <Link to="/catalog" style={{ color: '#888', textDecoration: 'none' }}> Catalog</Link> /
        <span style={{ color: '#ff2800' }}> {tour.title}</span>
      </div>

      <button className="outline-btn" onClick={() => navigate(-1)} style={{ marginBottom: '20px' }}>
        ← Go Back
      </button>

      <div className="item-details">
        <div className="item-image-wrapper">
          <img src={tour.image} alt={tour.title} className="item-image-large" />
        </div>

        <div className="item-info-large">
          <p className="country">{tour.country}</p>
          <h1>{tour.title}</h1>
          <p className="price">
            €{tour.price} <span className="price-note">/ person</span>
          </p>
          <p className="desc-text">
            Experience the thrill of the {tour.title}. Get premium grandstand tickets, exclusive access, and unforgettable fan zones.
          </p>
        </div>
      </div>

      <div className="similar-tours">
        <h2>You May Also Like</h2>
        <div className="items-grid">
          {similarTours.map((t) => (
            <TourCard key={t.id} {...t} />
          ))}
        </div>
      </div>
    </main>
  );
};

export default ItemPage;

import React, { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PrimaryButton from '../components/PrimaryButton';
import TourCard from '../components/TourCard';
import { TOURS_DATA } from '../data/toursData';

const ItemPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const tour = TOURS_DATA.find((t) => t.id === Number(id));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!tour) {
    return (
      <main className="page-container">
        <div style={{ textAlign: 'center', marginTop: '100px' }}>
          <h2>🏎️ Oops! Tour not found.</h2>
          <p>The Grand Prix you are looking for does not exist.</p>
          <PrimaryButton onClick={() => navigate('/catalog')}>Back to Catalog</PrimaryButton>
        </div>
      </main>
    );
  }

  const similarTours = TOURS_DATA.filter((t) => t.id !== tour.id).slice(0, 3);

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

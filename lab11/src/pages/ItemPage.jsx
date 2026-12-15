import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/actions';
import PrimaryButton from '../components/PrimaryButton';
import TourCard from '../components/TourCard';
import Loader from '../components/Loader';
import { fetchTourById, fetchTours } from '../api/toursApi';

const DURATION_OPTIONS = [
  { days: 3, label: '3 Days (Race Weekend)', extra: 0 },
  { days: 5, label: '5 Days (Extended)', extra: 400 },
  { days: 7, label: '7 Days (Full Week)', extra: 850 }
];

const PADDOCK_PRICE = 1500;

const ItemPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [tour, setTour] = useState(null);
  const [similarTours, setSimilarTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedDays, setSelectedDays] = useState(3);
  const [hasPaddockPass, setHasPaddockPass] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedDays(3);
    setHasPaddockPass(false);
    setAddedFeedback(false);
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

  const durationObj = DURATION_OPTIONS.find((opt) => opt.days === selectedDays) || DURATION_OPTIONS[0];
  const finalPrice = tour.price + durationObj.extra + (hasPaddockPass ? PADDOCK_PRICE : 0);

  const handleAddToCart = () => {
    const cartItem = {
      cartItemId: `${tour.id}-${selectedDays}d-${hasPaddockPass ? 'paddock' : 'grandstand'}`,
      id: tour.id,
      title: tour.title,
      country: tour.country,
      image: tour.image,
      days: selectedDays,
      paddockPass: hasPaddockPass,
      price: finalPrice
    };

    dispatch(addToCart(cartItem));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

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
            €{finalPrice} <span className="price-note">/ person</span>
          </p>

          <div className="tour-options">
            <div className="option-group">
              <label className="option-label">📅 Trip Duration:</label>
              <div className="option-buttons">
                {DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.days}
                    type="button"
                    className={`option-btn ${selectedDays === opt.days ? 'selected' : ''}`}
                    onClick={() => setSelectedDays(opt.days)}
                  >
                    <span>{opt.days} Days</span>
                    <small>{opt.extra === 0 ? 'Base' : `+€${opt.extra}`}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="option-group">
              <label className="option-label">🎟️ Ticket Type:</label>
              <div className="option-buttons">
                <button
                  type="button"
                  className={`option-btn ${!hasPaddockPass ? 'selected' : ''}`}
                  onClick={() => setHasPaddockPass(false)}
                >
                  <span>🪑 Grandstand</span>
                  <small>Standard seats (Base)</small>
                </button>
                <button
                  type="button"
                  className={`option-btn ${hasPaddockPass ? 'selected' : ''}`}
                  onClick={() => setHasPaddockPass(true)}
                >
                  <span>🏆 Paddock Pass</span>
                  <small>VIP access (+€{PADDOCK_PRICE})</small>
                </button>
              </div>
            </div>
          </div>

          <div className="item-actions-row">
            <PrimaryButton onClick={handleAddToCart}>
              {addedFeedback ? '✓ Added to Cart!' : 'Add to Cart'}
            </PrimaryButton>
            <Link to="/cart" className="outline-btn">Go to Cart →</Link>
          </div>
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

import React from 'react';
import { Link } from 'react-router-dom';

const TourCard = ({ id, title, country, price, image, isPopular }) => {
  return (
    <div className="tour-card">
      {isPopular && <div className="badge">Best Seller</div>}
      <div className="tour-image" style={{ backgroundImage: `url(${image})` }}></div>
      <div className="tour-info">
        <p className="country">{country}</p>
        <h3>{title}</h3>
        <div className="tour-footer">
          <span className="price">€{price}</span>
          <Link to={`/item/${id}`} className="outline-btn">View More</Link>
        </div>
      </div>
    </div>
  );
};

export default TourCard;

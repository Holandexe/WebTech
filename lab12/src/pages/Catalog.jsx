import React, { useState, useEffect } from 'react';
import TourCard from '../components/TourCard';
import Input from '../components/Input';
import Select from '../components/Select';
import Loader from '../components/Loader';
import { fetchTours, fetchCountries } from '../api/toursApi';

const Catalog = () => {
  const [tours, setTours] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [sortPrice, setSortPrice] = useState('default');

  const getFlag = (country) => {
    const flags = {
      Netherlands: '🇳🇱', Monaco: '🇲🇨', Belgium: '🇧🇪',
      Italy: '🇮🇹', 'United Kingdom': '🇬🇧', Spain: '🇪🇸',
      Japan: '🇯🇵', Mexico: '🇲🇽'
    };
    return flags[country] || '🏳️';
  };

  useEffect(() => {
    fetchCountries()
      .then((data) => setCountries(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const loadFilteredTours = async () => {
      try {
        setLoading(true);
        const data = await fetchTours({
          country: selectedCountry,
          sort: sortPrice
        });
        setTours(data);
        setError(null);
      } catch (err) {
        setError('Unable to load tours at the moment. Please try again shortly.');
      } finally {
        setLoading(false);
      }
    };

    loadFilteredTours();
  }, [selectedCountry, sortPrice]);

  const countryOptions = [
    { label: '🌍 All Countries', value: 'All' },
    ...countries.map((c) => ({
      label: `${getFlag(c)} ${c}`,
      value: c
    }))
  ];

  const visibleTours = tours.filter((tour) =>
    tour.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="page-container">
      <div className="section-header">
        <h2>All Tours Catalog</h2>
      </div>

      <div className="filters-section">
        <Input
          placeholder="Search by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select
          options={countryOptions}
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
        />
        <Select
          options={[
            { label: '💸 Sort by Price', value: 'default' },
            { label: '📈 Price: Low to High', value: 'asc' },
            { label: '📉 Price: High to Low', value: 'desc' }
          ]}
          value={sortPrice}
          onChange={(e) => setSortPrice(e.target.value)}
        />
      </div>

      {loading && <Loader text="Fetching tours..." />}
      {error && <div className="error-box">{error}</div>}

      {!loading && !error && (
        <div className="items-grid">
          {visibleTours.length > 0 ? (
            visibleTours.map((tour) => <TourCard key={tour.id} {...tour} />)
          ) : (
            <h3>No tours match your search criteria.</h3>
          )}
        </div>
      )}
    </main>
  );
};

export default Catalog;

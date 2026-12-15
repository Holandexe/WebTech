import React, { useState } from 'react';
import TourCard from '../components/TourCard';
import Input from '../components/Input';
import Select from '../components/Select';
import { TOURS_DATA } from '../data/toursData';

const Catalog = () => {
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

  const countries = [...new Set(TOURS_DATA.map((t) => t.country))];
  const countryOptions = [
    { label: '🌍 All Countries', value: 'All' },
    ...countries.map((c) => ({ label: `${getFlag(c)} ${c}`, value: c }))
  ];

  const visibleTours = TOURS_DATA
    .filter((t) => selectedCountry === 'All' || t.country === selectedCountry)
    .filter((t) => t.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortPrice === 'asc') return a.price - b.price;
      if (sortPrice === 'desc') return b.price - a.price;
      return 0;
    });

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

      <div className="items-grid">
        {visibleTours.length > 0 ? (
          visibleTours.map((tour) => <TourCard key={tour.id} {...tour} />)
        ) : (
          <h3>No tours match your search criteria.</h3>
        )}
      </div>
    </main>
  );
};

export default Catalog;

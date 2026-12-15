const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const TOURS = [
  {
    id: 1,
    title: 'Dutch Grand Prix — Zandvoort VIP',
    country: 'Netherlands',
    price: 1250,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1541410965313-d53b3c16ef17?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 2,
    title: 'Monaco Grand Prix — Yacht & Grandstand',
    country: 'Monaco',
    price: 2850,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 3,
    title: 'Belgian Grand Prix — Spa-Francorchamps',
    country: 'Belgium',
    price: 980,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 4,
    title: 'Italian Grand Prix — Monza Tifosi Pass',
    country: 'Italy',
    price: 1120,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1532906619279-a4b7267faa66?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 5,
    title: 'British Grand Prix — Silverstone Club',
    country: 'United Kingdom',
    price: 1390,
    isPopular: false,
    image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 6,
    title: 'Japanese Grand Prix — Suzuka Apex',
    country: 'Japan',
    price: 1750,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 7,
    title: 'Spanish Grand Prix — Barcelona-Catalunya',
    country: 'Spain',
    price: 920,
    isPopular: false,
    image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 8,
    title: 'Mexico City Grand Prix — Foro Sol Stadium',
    country: 'Mexico',
    price: 1480,
    isPopular: false,
    image: 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?auto=format&fit=crop&w=900&q=80'
  }
];

app.get('/api/tours', (req, res) => {
  const { country, sort } = req.query;
  let result = [...TOURS];

  if (country && country !== 'All') {
    result = result.filter((t) => t.country.toLowerCase() === country.toLowerCase());
  }

  if (sort === 'asc') {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === 'desc') {
    result.sort((a, b) => b.price - a.price);
  }

  setTimeout(() => {
    res.json(result);
  }, 250);
});

app.get('/api/tours/:id', (req, res) => {
  const id = Number(req.params.id);
  const tour = TOURS.find((t) => t.id === id);
  if (!tour) {
    return res.status(404).json({ message: 'Tour not found' });
  }
  setTimeout(() => {
    res.json(tour);
  }, 200);
});

app.get('/api/countries', (req, res) => {
  const countries = [...new Set(TOURS.map((t) => t.country))];
  res.json(countries);
});

app.listen(PORT, () => {
  console.log(`Verstappen Tour API running on http://localhost:${PORT}`);
});

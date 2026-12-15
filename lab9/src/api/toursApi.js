import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

export const fetchTours = async (filters = {}) => {
  const params = {};

  if (filters.country && filters.country !== 'All') {
    params.country = filters.country;
  }
  if (filters.sort && filters.sort !== 'default') {
    params.sort = filters.sort;
  }

  const response = await api.get('/tours', { params });
  return response.data;
};

export const fetchTourById = async (id) => {
  const response = await api.get(`/tours/${id}`);
  return response.data;
};

export const fetchCountries = async () => {
  const response = await api.get('/countries');
  return response.data;
};

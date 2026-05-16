import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE });

export const getProducts = (params) => api.get('/products', { params });
export const getProduct = (id) => api.get(`/products/${id}`);
export const addReview = (id, data) => api.post(`/products/${id}/reviews`, data);
export const createOrder = (data) => api.post('/orders', data);
export const getOrder = (orderNumber) => api.get(`/orders/${orderNumber}`);

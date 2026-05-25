import axios from 'axios';
import { auth } from './auth';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
});

api.interceptors.request.use((config) => {
  const token = auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      auth.clear();
      if (!location.pathname.startsWith('/login') && !location.pathname.startsWith('/register') && location.pathname !== '/') {
        location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

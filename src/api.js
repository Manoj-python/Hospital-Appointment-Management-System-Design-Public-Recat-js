import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
});

api.interceptors.request.use((config) => {
  const publicPaths = ['register/doctor/', 'register/patient/', 'login/'];
  const isPublic = publicPaths.some((path) => config.url.includes(path));

  if (!isPublic) {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Token ${token}`;
  }

  return config;
});

export default api;

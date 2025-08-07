import axios from 'axios';

const api = axios.create({
  baseURL: 'http://13.232.106.114:8000/api/', // ✅ Use your EC2 public IP!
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

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Sirf tabhi redirect karo jab error /auth/login ke alawa kisi aur API par aaye
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response && error.response.status === 401 && !isLoginRequest) {
      localStorage.clear();
      window.location.href = '/';
    }

    if (error.response?.data?.detail && Array.isArray(error.response.data.detail)) {
      const firstError = error.response.data.detail[0];
      error.response.data.detail = `${firstError.loc?.slice(-1)[0] || 'Field'}: ${firstError.msg}`;
    }

    return Promise.reject(error);
  }
);

export default api;

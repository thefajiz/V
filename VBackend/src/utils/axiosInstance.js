import axios from 'axios';
import useAuthStore from '../store/authStore';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Add request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');
    
    // If it's an admin route, use admin token
    if (config.url.includes('/admin/') && adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } 
    // Otherwise use regular user token
    else if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { logout, setIsAdmin } = useAuthStore.getState();
    
    if (error.response) {
      // Handle session expiration
      if (error.response.status === 401) {
        // Clear tokens
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken');
        
        // Reset auth state
        logout();
        setIsAdmin(false);
        
        // If it's an admin route, redirect to admin login
        if (error.config.url.includes('/api/admin/')) {
          window.location.href = '/admin/login';
        } else {
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance; 
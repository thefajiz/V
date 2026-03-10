import axios from 'axios';

// Get the API base URL from environment variables
// Vite exposes env variables prefixed with VITE_ on the import.meta.env object
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'; // Removed /api from base URL

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Increased timeout to 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true, // Important for CORS with credentials
});

// --- Interceptors (Optional but Recommended) --- //

// Request Interceptor: Add Authorization token to headers if available
axiosInstance.interceptors.request.use(
  (config) => {
    // Attach adminToken for admin routes, authToken for others
    if (config.url && config.url.startsWith('/api/admin')) {
      const adminToken = localStorage.getItem('adminToken');
      if (adminToken) {
        config.headers.Authorization = `Bearer ${adminToken}`;
      }
    } else {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle common responses or errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Handle 401 Unauthorized
      if (error.response.status === 401) {
        // If it's an admin route, clear adminToken and redirect to admin login
        if (error.config && error.config.url && error.config.url.startsWith('/api/admin')) {
          localStorage.removeItem('adminToken');
          window.location.href = '/admin/login';
          return Promise.reject(new Error('Admin session expired. Please log in again.'));
        } else {
          // Clear auth data for normal user
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/login';
          return Promise.reject(new Error('Session expired. Please log in again.'));
        }
      }
      
      // Handle 403 Forbidden
      if (error.response.status === 403) {
        return Promise.reject(new Error('You do not have permission to perform this action.'));
      }
      
      // Handle other errors
      const errorMessage = error.response.data?.detail || 'An error occurred';
      return Promise.reject(new Error(errorMessage));
    }
    
    // Handle network errors
    if (error.request) {
      return Promise.reject(new Error('No response received from server'));
    }
    
    // Handle other errors
    return Promise.reject(new Error('Error setting up the request'));
  }
);

export default axiosInstance; 
import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  withCredentials: true, // Important for cookies if using them
});

// Request interceptor - Add token to every request
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    
    console.log('Token from localStorage:', token ? 'Found' : 'Not found');
    
    // Add Authorization header if token exists
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Authorization header added');
    } else {
      console.warn('No token found in localStorage');
    }
    
    // Ensure Content-Type is set (but not for FormData - let browser handle it)
    if (!config.headers['Content-Type'] && !(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('401 Unauthorized - Token may be invalid or expired');
      
      // Clear invalid token
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      
      // Redirect to login
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      console.error('403 Forbidden - User does not have permission');
    } else if (error.response?.status === 404) {
      console.error('404 Not Found - API endpoint does not exist');
    } else if (error.response?.status === 500) {
      console.error('500 Server Error');
    }
    
    return Promise.reject(error);
  }
);

export default api;
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {}
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      
      // If error is 401 and we haven't tried to refresh the token yet
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        
        try {
          // Import here to avoid circular dependency
          const { refreshToken } = require('../context/AuthContext').useAuth();
          const success = await refreshToken();
          
          if (success) {
            // Retry the original request with new token
            return api(originalRequest);
          }
        } catch (refreshError) {
          // If refresh fails, redirect to login
          return Promise.reject(refreshError);
        }
      }
      
      return Promise.reject(error);
    }
  );
  
  export default api;
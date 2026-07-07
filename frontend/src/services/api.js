import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5050/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('agriai-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiry (401)
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Check if error is 401 (Unauthorized) and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('agriai-refresh-token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Request new access token using refresh token
        const refreshResponse = await axios.post(
          `${API.defaults.baseURL}/auth/refresh`,
          { refreshToken }
        );

        const { accessToken } = refreshResponse.data;
        localStorage.setItem('agriai-token', accessToken);

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return API(originalRequest);
      } catch (refreshError) {
        console.error('Refresh token expired or failed:', refreshError.message);
        
        // Log out user
        localStorage.removeItem('agriai-token');
        localStorage.removeItem('agriai-refresh-token');
        localStorage.removeItem('agriai-user');
        
        // Dispatch custom logout event so components can redirect
        window.dispatchEvent(new Event('auth-logout'));
        
        return Promise.reject(error);
      }
    }
    
    return Promise.reject(error);
  }
);

export default API;

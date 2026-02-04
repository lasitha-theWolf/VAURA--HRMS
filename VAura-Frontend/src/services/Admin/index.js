import axios from 'axios';
import config from '../../config/config';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: config.API_BASE_URL,
  timeout: config.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add authorization token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle unauthorized errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userType');
      window.location.href = '/system-admin/login';
    }
    return Promise.reject(error);
  }
);

// Export services
export { default as AuthService } from './AuthService';
export { default as AdminService } from './AdminService';
export { default as CompanyService } from './CompanyService';
export { default as HRManagementService } from './HRManagementService';

// Export apiClient for direct use
export default apiClient; 
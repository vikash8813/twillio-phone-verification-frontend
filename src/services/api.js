import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const verificationAPI = {
  // Send verification code
  sendCode: (phoneNumber) => 
    api.post('/verify/send-code', { phoneNumber }),

  // Verify code
  verifyCode: (phoneNumber, code) => 
    api.post('/verify/verify-code', { phoneNumber, code }),

  // Get verification status
  getStatus: () => 
    api.get('/verify/status'),
};

export const authAPI = {
  // Login user
  login: (phoneNumber) => 
    api.post('/auth/login', { phoneNumber }),
};

export default api;
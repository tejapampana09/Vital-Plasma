import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue = [];


const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor - Add token to headers
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

// Response Interceptor - Handle token refresh
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue the request while refreshing
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return API(originalRequest);
        }).catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('vp_refresh_token');
        if (!refreshToken) {
          // No refresh token, redirect to login
          localStorage.removeItem('vp_token');
          localStorage.removeItem('vp_refresh_token');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const response = await axios.post(
          `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/refresh-token`,
          { refreshToken }
        );

        const { token: newToken } = response.data;
        localStorage.setItem('vp_token', newToken);

        API.defaults.headers.Authorization = `Bearer ${newToken}`;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        processQueue(null, newToken);
        return API(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem('vp_token');
        localStorage.removeItem('vp_refresh_token');
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  logout: () => API.post('/auth/logout'),
  refreshToken: (data) => API.post('/auth/refresh-token', data)
};

// User APIs
export const userAPI = {
  getProfile: () => API.get('/users/profile'),
  updateProfile: (data) => API.put('/users/profile', data),
  getDonors: (params) => API.get('/users/donors', { params }),
  getDonorById: (id) => API.get(`/users/donors/${id}`),
  getUserById: (id) => API.get(`/users/user/${id}`),
  searchUsers: (query) => API.get('/users/search', { params: query }),
  updateLastDonationDate: () => API.put('/users/donation-date')
};

// Request APIs
export const requestAPI = {
  createRequest: (data) => API.post('/requests', data),
  getAllRequests: (params) => API.get('/requests', { params }),
  getUserRequests: () => API.get('/requests/user/my-requests'),
  getRequestById: (id) => API.get(`/requests/${id}`),
  updateRequest: (id, data) => API.put(`/requests/${id}`, data),
  addDonorResponse: (data) => API.post('/requests/response/add', data),
  selectDonor: (data) => API.post('/requests/select-donor', data),
  deleteRequest: (id) => API.delete(`/requests/${id}`)
};

// Match APIs
export const matchAPI = {
  findMatchingDonors: (requestId) => API.get(`/match/donors/${requestId}`),
  getMatchStats: () => API.get('/match/stats'),
  getNearbyDonors: (params) => API.get('/match/nearby/donors', { params }),
  getRequestsByLocation: (params) => API.get('/match/requests/location', { params })
};

// Chat APIs
export const chatAPI = {
  createOrGetChat: (data) => API.post('/chat/create', data),
  sendMessage: (data) => API.post('/chat/send', data),
  getChatMessages: (chatId) => API.get(`/chat/${chatId}`),
  getUserChats: () => API.get('/chat/user/chats'),
  markAsRead: (chatId) => API.put(`/chat/${chatId}/read`),
  deleteChat: (chatId) => API.delete(`/chat/${chatId}`)
};

export default API;

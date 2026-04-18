import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor to add token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

// Auth APIs
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  logout: () => API.post('/auth/logout')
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

import axios from 'axios';

// Get raw API URL from environment or default to localhost
const raw = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Normalize: remove trailing slashes
const baseUrl = String(raw).replace(/\/+$/, '');

// Ensure /api is included (add if not present)
const API_URL = baseUrl.endsWith('/api') ? baseUrl : `${baseUrl}/api`;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Student APIs
export const studentAPI = {
  register: (data) => api.post('/students/register', data),
  login: (data) => api.post('/students/login', data),
  logout: () => api.post('/students/logout'),
  checkSession: () => api.get('/students/check-session'),
  updateProfile: (data) => api.put('/students/update', data),
  getStudent: (id) => api.get(`/students/${id}`),
  getMyProfile: () => api.get('/students/profile'),
  searchStudents: (query) => api.get(`/students/search?q=${query}`),
  getMatchingStudents: (skills) => api.post('/students/matching', { skills }),
  verifyEmail: (token) => api.get(`/students/verify-email?token=${token}`),
};

// Mentor APIs
export const mentorAPI = {
  register: (data) => api.post('/mentors/register', data),
  login: (data) => api.post('/mentors/login', data),
  logout: () => api.post('/mentors/logout'),
  checkSession: () => api.get('/mentors/check-session'),
  updateProfile: (data) => api.put('/mentors/update', data),
  getMentor: (id) => api.get(`/mentors/${id}`),
  getMyProfile: () => api.get('/mentors/profile'),
  getAllMentors: () => api.get('/mentors'),
  searchMentors: (query) => api.get(`/mentors/search?q=${query}`),
  getMatchingMentors: (interests) => api.post('/mentors/matching', { interests }),
  verifyEmail: (token) => api.get(`/mentors/verify-email?token=${token}`),
};

// Messaging APIs
export const messageAPI = {
  send: (payload) => api.post('/messages/send', payload),
  getConversation: (userId) => api.get(`/messages/conversation/${userId}`),
  markRead: (userId) => api.put(`/messages/read/${userId}`),
  unread: () => api.get('/messages/unread'),
  deleteConversation: (userId) => api.delete(`/messages/conversation/${userId}`),
};

// Admin APIs
export const adminAPI = {
  login: (data) => api.post('/admin/login', data),
  logout: () => api.post('/admin/logout'),
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getAllStudents: (page, limit, search) => api.get(`/admin/students?page=${page}&limit=${limit}&search=${search}`),
  getAllMentors: (page, limit, search) => api.get(`/admin/mentors?page=${page}&limit=${limit}&search=${search}`),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),
  deleteMentor: (id) => api.delete(`/admin/mentors/${id}`),
  bulkDeleteStudents: (ids) => api.delete('/admin/students/bulk-delete', { data: { ids } }),
  bulkDeleteMentors: (ids) => api.delete('/admin/mentors/bulk-delete', { data: { ids } }),
  updateStudent: (id, data) => api.put(`/admin/students/${id}`, data),
  updateMentor: (id, data) => api.put(`/admin/mentors/${id}`, data),
};

export default api;

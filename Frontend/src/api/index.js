import axios from 'axios';

// Auto-detect API URL based on environment
const getBaseURL = () => {
  const envURL = import.meta.env.VITE_API_URL?.trim();

  // Allow explicit override from .env when needed
  if (envURL) {
    return envURL;
  }

  // Default to same-origin API route (works with Vite proxy in dev and serverless in prod)
  return '/api';
};

const API = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if it exists
API.interceptors.request.use(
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

// Auth endpoints
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  logout: () => API.post('/auth/logout'),
  getMe: () => API.get('/auth/me')
};

// User endpoints
export const userAPI = {
  updateProfile: (data) => API.put('/user/profile', data),
  updatePassword: (data) => API.put('/user/password', data)
};

// Timetable endpoints
export const timetableAPI = {
  get: () => API.get('/timetable'),
  create: (data) => API.post('/timetable', data),
  update: (id, data) => API.put(`/timetable/${id}`, data),
  delete: (id) => API.delete(`/timetable/${id}`),
  upload: (data) => API.post('/timetable/upload', data),
  getTemplate: () => API.get('/timetable/template'),
  // Share endpoints
  generateShareLink: (data) => API.post('/timetable/share', data),
  getSharedTimetable: (shareId) => API.get(`/timetable/share/${shareId}`),
  importSharedTimetable: (shareId) => API.post(`/timetable/share/${shareId}/import`),
  getMyShares: () => API.get('/timetable/my-shares'),
  revokeShareLink: (shareId) => API.delete(`/timetable/share/${shareId}`)
};

// Attendance endpoints
export const attendanceAPI = {
  getAll: (params) => API.get('/attendance', { params }),
  getByDate: (date) => API.get(`/attendance/${date}`),
  create: (data) => API.post('/attendance', data),
  getStats: () => API.get('/attendance/stats/summary'),
  getSemesterStats: (params) => API.get('/attendance/stats/semester', { params }),
  getDetailedStats: (subject) => API.get(`/attendance/stats/detailed/${encodeURIComponent(subject)}`),
  delete: (id) => API.delete(`/attendance/${id}`)
};

export default API;

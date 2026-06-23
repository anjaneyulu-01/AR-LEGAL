import apiClient, { request } from './apiClient.js';

/* ---------------- Auth ---------------- */
export const authApi = {
  login: (data) => request(apiClient.post('/auth/login', data)),
  register: (data) => request(apiClient.post('/auth/register', data)),
  logout: () => request(apiClient.post('/auth/logout')),
  me: () => request(apiClient.get('/auth/me')),
  updateProfile: (data) => request(apiClient.patch('/auth/update-profile', data)),
  updatePassword: (data) => request(apiClient.patch('/auth/update-password', data)),
  forgotPassword: (data) => request(apiClient.post('/auth/forgot-password', data)),
  resetPassword: (token, data) => request(apiClient.post(`/auth/reset-password/${token}`, data)),
};

/* ---------------- Dashboards ---------------- */
export const dashboardApi = {
  admin: () => request(apiClient.get('/dashboard/admin')),
  staff: () => request(apiClient.get('/dashboard/staff')),
  client: () => request(apiClient.get('/dashboard/client')),
  activity: (limit = 30) => request(apiClient.get(`/dashboard/activity?limit=${limit}`)),
};

/* ---------------- Cases ---------------- */
export const caseApi = {
  list: (params) => request(apiClient.get('/cases', { params })),
  get: (id) => request(apiClient.get(`/cases/${id}`)),
  create: (data) => request(apiClient.post('/cases', data)),
  update: (id, data) => request(apiClient.patch(`/cases/${id}`, data)),
  remove: (id) => request(apiClient.delete(`/cases/${id}`)),
  addNote: (id, text) => request(apiClient.post(`/cases/${id}/notes`, { text })),
  addTimeline: (id, data) => request(apiClient.post(`/cases/${id}/timeline`, data)),
  assign: (id, data) => request(apiClient.post(`/cases/${id}/assign`, data)),
  assignments: (id) => request(apiClient.get(`/cases/${id}/assignments`)),
  track: (data) => request(apiClient.post('/cases/track', data, { skipAuthRedirect: true })),
};

/* ---------------- Clients ---------------- */
export const clientApi = {
  list: (params) => request(apiClient.get('/clients', { params })),
  get: (id) => request(apiClient.get(`/clients/${id}`)),
  create: (data) => request(apiClient.post('/clients', data)),
  update: (id, data) => request(apiClient.patch(`/clients/${id}`, data)),
  remove: (id) => request(apiClient.delete(`/clients/${id}`)),
  grantPortal: (id, data) => request(apiClient.post(`/clients/${id}/portal-access`, data)),
};

/* ---------------- Users / Team ---------------- */
export const userApi = {
  publicTeam: () => request(apiClient.get('/users/team')),
  list: (params) => request(apiClient.get('/users', { params })),
  staff: () => request(apiClient.get('/users/staff')),
  get: (id) => request(apiClient.get(`/users/${id}`)),
  create: (data) => request(apiClient.post('/users', data)),
  update: (id, data) => request(apiClient.patch(`/users/${id}`, data)),
  remove: (id) => request(apiClient.delete(`/users/${id}`)),
  workload: (id) => request(apiClient.get(`/users/${id}/workload`)),
};

/* ---------------- Hearings ---------------- */
export const hearingApi = {
  list: (params) => request(apiClient.get('/hearings', { params })),
  today: () => request(apiClient.get('/hearings/today')),
  create: (data) => request(apiClient.post('/hearings', data)),
  update: (id, data) => request(apiClient.patch(`/hearings/${id}`, data)),
  remove: (id) => request(apiClient.delete(`/hearings/${id}`)),
};

/* ---------------- Tasks ---------------- */
export const taskApi = {
  list: (params) => request(apiClient.get('/tasks', { params })),
  create: (data) => request(apiClient.post('/tasks', data)),
  update: (id, data) => request(apiClient.patch(`/tasks/${id}`, data)),
  remove: (id) => request(apiClient.delete(`/tasks/${id}`)),
};

/* ---------------- Documents ---------------- */
export const documentApi = {
  list: (caseId) => request(apiClient.get('/documents', { params: { case: caseId } })),
  upload: (formData) =>
    request(
      apiClient.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ),
  update: (id, data) => request(apiClient.patch(`/documents/${id}`, data)),
  remove: (id) => request(apiClient.delete(`/documents/${id}`)),
  downloadUrl: (id) => `${import.meta.env.VITE_API_URL || '/api/v1'}/documents/${id}/download`,
};

/* ---------------- Images ---------------- */
export const imageApi = {
  upload: (formData) =>
    request(
      apiClient.post('/images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ),
};

/* ---------------- Notifications ---------------- */
export const notificationApi = {
  list: (params) => request(apiClient.get('/notifications', { params })),
  unreadCount: () => request(apiClient.get('/notifications/unread-count')),
  read: (id) => request(apiClient.patch(`/notifications/${id}/read`)),
  readAll: () => request(apiClient.patch('/notifications/read-all')),
  remove: (id) => request(apiClient.delete(`/notifications/${id}`)),
};

/* ---------------- Inquiries / CRM ---------------- */
export const inquiryApi = {
  create: (data) => request(apiClient.post('/inquiries', data, { skipAuthRedirect: true })),
  list: (params) => request(apiClient.get('/inquiries', { params })),
  update: (id, data) => request(apiClient.patch(`/inquiries/${id}`, data)),
  convert: (id) => request(apiClient.post(`/inquiries/${id}/convert`)),
  remove: (id) => request(apiClient.delete(`/inquiries/${id}`)),
};

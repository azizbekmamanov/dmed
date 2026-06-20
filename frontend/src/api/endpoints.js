import api from './client.js';

export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const dashboardApi = {
  admin: () => api.get('/dashboard/admin'),
  clinician: () => api.get('/dashboard/clinician'),
  reception: () => api.get('/dashboard/reception'),
};

export const patientApi = {
  list: (params) => api.get('/patients', { params }),
  get: (id) => api.get(`/patients/${id}`),
  timeline: (id) => api.get(`/patients/${id}/timeline`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.patch(`/patients/${id}`, data),
  remove: (id) => api.delete(`/patients/${id}`),
};

export const diagnosisApi = {
  list: (params) => api.get('/diagnoses', { params }),
  create: (data) => api.post('/diagnoses', data),
  update: (id, data) => api.patch(`/diagnoses/${id}`, data),
};

export const appointmentApi = {
  list: (params) => api.get('/appointments', { params }),
  queue: () => api.get('/appointments/queue'),
  create: (data) => api.post('/appointments', data),
  setStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }),
};

export const userApi = {
  list: (params) => api.get('/users', { params }),
  clinicians: () => api.get('/users/clinicians'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.patch(`/users/${id}`, data),
  toggle: (id) => api.patch(`/users/${id}/toggle`),
};

export const auditApi = {
  list: (params) => api.get('/audit', { params }),
};

export const portalApi = {
  dashboard: () => api.get('/portal/dashboard'),
  profile: () => api.get('/portal/profile'),
  records: () => api.get('/portal/records'),
  appointments: () => api.get('/portal/appointments'),
};

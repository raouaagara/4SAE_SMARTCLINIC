// src/services/api.js
import axios from 'axios';

const API_BASE = 'http://localhost:8080/api';

const api = axios.create({ baseURL: API_BASE });

// Intercepteur: injecter le token JWT stocké en localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// === PATIENTS ===
export const patientService = {
  getAll:          ()         => api.get('/patients'),
  getById:         (id)       => api.get(`/patients/${id}`),
  getWithDoctor:   (id)       => api.get(`/patients/${id}/doctor`),
  create:          (data)     => api.post('/patients', data),
  update:          (id, data) => api.put(`/patients/${id}`, data),
  delete:          (id)       => api.delete(`/patients/${id}`),
};

// === DOCTORS ===
export const doctorService = {
  getAll:   ()         => api.get('/doctors'),
  getById:  (id)       => api.get(`/doctors/${id}`),
  create:   (data)     => api.post('/doctors', data),
  update:   (id, data) => api.put(`/doctors/${id}`, data),
  delete:   (id)       => api.delete(`/doctors/${id}`),
};

// === DOSSIER MÉDICAL ===
export const dossierService = {
  getOrdonnances:   (patientId)           => api.get(`/dossier/${patientId}/ordonnances`),
  createOrdonnance: (patientId, data)     => api.post(`/dossier/${patientId}/ordonnances`, data),
  updateOrdonnance: (patientId, id, data) => api.put(`/dossier/${patientId}/ordonnances/${id}`, data),
  deleteOrdonnance: (patientId, id)       => api.delete(`/dossier/${patientId}/ordonnances/${id}`),

  getNotifications: (patientId)           => api.get(`/dossier/${patientId}/notifications`),
  getUnreadCount:   (patientId)           => api.get(`/dossier/${patientId}/notifications/unread-count`),
  markAsRead:       (patientId, id)       => api.patch(`/dossier/${patientId}/notifications/${id}/read`),
  markAllAsRead:    (patientId)           => api.patch(`/dossier/${patientId}/notifications/read-all`),

  getDocuments:     (patientId)           => api.get(`/dossier/${patientId}/documents`),
  uploadDocument:   (patientId, formData) => api.post(`/dossier/${patientId}/documents`, formData),
  deleteDocument:   (patientId, id)       => api.delete(`/dossier/${patientId}/documents/${id}`),

  getSuivi:         (patientId)           => api.get(`/dossier/${patientId}/suivi-sante`),
  addSuivi:         (patientId, data)     => api.post(`/dossier/${patientId}/suivi-sante`, data),
};

export default api;

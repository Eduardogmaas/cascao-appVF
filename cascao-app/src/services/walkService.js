import { api } from './api';

// Chamadas à API real (cascao-api). Só são usadas quando USE_MOCK = false.
// Os nomes das rotas e campos seguem o backend.
export const walkService = {
  searchDogWalkers: ({ latitude, longitude, raioKm = 5 }) =>
    api.get(`/dogwalkers/search?lat=${latitude}&lng=${longitude}&raioKm=${raioKm}`),

  getDogWalker: (id) => api.get(`/dogwalkers/${id}`),

  requestWalk: (payload, token) => api.post('/walks', payload, token),

  respond: (walkId, decision, token) => api.put(`/walks/${walkId}/respond`, { decision }, token),
  start: (walkId, token) => api.put(`/walks/${walkId}/start`, {}, token),
  finish: (walkId, token) => api.put(`/walks/${walkId}/finish`, {}, token),
  cancel: (walkId, token) => api.put(`/walks/${walkId}/cancel`, {}, token),

  history: (token) => api.get('/walks/history', token),
  pending: (token) => api.get('/walks/pending', token),

  review: (walkId, { nota, comentario }, token) =>
    api.post(`/walks/${walkId}/review`, { nota, comentario }, token),
};

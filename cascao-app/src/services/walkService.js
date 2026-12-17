import { api } from './api';

// Serviço de passeios alinhado às rotas REST atuais. A busca é por cidade;
// esta versão não utiliza GPS ou geolocalização.
export const walkService = {
  searchDogWalkers: (token) => api.get('/dogwalkers', token),
  getDogWalker: (id, token) => api.get('/dogwalkers/' + id, token),
  requestWalk: (payload, token) => api.post('/walks', payload, token),
  respond: (walkId, decision, token) => api.put('/walks/' + walkId + '/respond', { decision }, token),
  start: (walkId, token) => api.put('/walks/' + walkId + '/start', {}, token),
  finish: (walkId, token) => api.put('/walks/' + walkId + '/finish', {}, token),
  cancel: (walkId, token) => api.put('/walks/' + walkId + '/cancel', {}, token),
  history: (token) => api.get('/walks/history', token),
  pending: (token) => api.get('/walks/pending', token),
  review: (walkId, payload, token) => api.post('/walks/' + walkId + '/review', payload, token),
  getAvailability: (token) => api.get('/dogwalkers/availability', token),
  saveAvailability: (payload, token) => api.put('/dogwalkers/availability', payload, token),
};
